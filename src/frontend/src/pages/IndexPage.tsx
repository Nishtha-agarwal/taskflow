import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { Calendar, ListChecks, Pencil, Plus, Trash2 } from "lucide-react";
import React from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { useCategories } from "../hooks/useCategories";
import {
  useDeleteTask,
  useTasks,
  useToggleTaskStatus,
} from "../hooks/useTasks";
import type { SidebarView, Task, TaskFilter } from "../types";
import { Priority, Status } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function tsToDate(ts: bigint): Date {
  return new Date(Number(ts / 1_000_000n));
}

function isToday(ts: bigint): boolean {
  const d = tsToDate(ts);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function isOverdue(ts: bigint, status: Status): boolean {
  return status !== Status.completed && tsToDate(ts) < new Date();
}

function formatDate(ts: bigint): string {
  return tsToDate(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

const PRIORITY_COLORS: Record<Priority, string> = {
  [Priority.high]: "task-badge task-priority-high",
  [Priority.medium]: "task-badge task-priority-medium",
  [Priority.low]: "task-badge task-priority-low",
};

const PRIORITY_ICONS: Record<Priority, string> = {
  [Priority.high]: "🔴",
  [Priority.medium]: "🟠",
  [Priority.low]: "🔵",
};

// ─── Task Card ────────────────────────────────────────────────────────────────

interface TaskCardProps {
  task: Task;
  index: number;
  categoryName?: string;
  onToggle: (id: bigint) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: bigint) => void;
}

function TaskCard({
  task,
  index,
  categoryName,
  onToggle,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const isCompleted = task.status === Status.completed;
  const hasOverdue = task.dueDate && isOverdue(task.dueDate, task.status);

  return (
    <div
      data-ocid={`tasks.item.${index}`}
      className={cn("task-card group relative", isCompleted && "opacity-60")}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          data-ocid={`tasks.checkbox.${index}`}
          checked={isCompleted}
          onCheckedChange={() => onToggle(task.id)}
          className="mt-0.5 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              "font-medium text-sm text-foreground leading-snug",
              isCompleted && "line-through text-muted-foreground",
            )}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            {task.dueDate && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md",
                  hasOverdue
                    ? "bg-destructive/10 text-destructive"
                    : "bg-muted text-muted-foreground",
                )}
              >
                <Calendar className="w-3 h-3" />
                {formatDate(task.dueDate)}
              </span>
            )}
            <span className={PRIORITY_COLORS[task.priority]}>
              {PRIORITY_ICONS[task.priority]} {task.priority}
            </span>
            {categoryName && (
              <Badge variant="secondary" className="text-xs py-0 h-5">
                {categoryName}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <Button
            data-ocid={`tasks.edit_button.${index}`}
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            onClick={() => onEdit(task)}
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button
            data-ocid={`tasks.delete_button.${index}`}
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

function getViewLabel(view: SidebarView): string {
  if (view === "all") return "All Tasks";
  if (view === "today") return "Today";
  if (view === "overdue") return "Overdue";
  if (view === "completed") return "Completed";
  return "Category";
}

export default function IndexPage() {
  const navigate = useNavigate();
  const [activeView, setActiveView] = React.useState<SidebarView>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [deleteId, setDeleteId] = React.useState<bigint | null>(null);

  const { data: categories = [] } = useCategories();
  const toggleTask = useToggleTaskStatus();
  const deleteTask = useDeleteTask();

  const filter: TaskFilter = React.useMemo(() => {
    const base: TaskFilter = {};
    if (searchQuery) base.searchText = searchQuery;
    if (activeView === "completed") base.status = Status.completed;
    else if (typeof activeView === "object")
      base.categoryId = activeView.categoryId;
    return base;
  }, [activeView, searchQuery]);

  const { data: allTasks = [], isLoading } = useTasks(filter);

  const tasks = React.useMemo(() => {
    if (activeView === "today")
      return allTasks.filter((t) => t.dueDate && isToday(t.dueDate));
    if (activeView === "overdue")
      return allTasks.filter(
        (t) => t.dueDate && isOverdue(t.dueDate, t.status),
      );
    return allTasks;
  }, [allTasks, activeView]);

  const categoryMap = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) {
      m.set(String(c.id), c.name);
    }
    return m;
  }, [categories]);

  const viewLabel =
    typeof activeView === "object"
      ? (categoryMap.get(String(activeView.categoryId)) ?? "Category")
      : getViewLabel(activeView);

  const handleToggle = async (id: bigint) => {
    try {
      await toggleTask.mutateAsync(id);
    } catch {
      toast.error("Failed to update task");
    }
  };

  const handleEdit = (task: Task) => {
    navigate({ to: "/tasks/$taskId", params: { taskId: String(task.id) } });
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteTask.mutateAsync(deleteId);
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Layout
      activeView={activeView}
      onViewChange={setActiveView}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1
              className="font-display text-2xl font-bold text-foreground tracking-tight"
              data-ocid="tasks.page.title"
            >
              {viewLabel}
            </h1>
            {tasks.length > 0 && (
              <p className="text-sm text-muted-foreground mt-0.5">
                {tasks.length} task{tasks.length !== 1 ? "s" : ""}
              </p>
            )}
          </div>
          <Button
            data-ocid="tasks.create.primary_button"
            onClick={() => navigate({ to: "/tasks/new" })}
            className="gap-2 font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" /> New task
          </Button>
        </div>

        {isLoading ? (
          <div
            className="grid gap-3 sm:grid-cols-2"
            data-ocid="tasks.loading_state"
          >
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-card rounded-lg border border-border p-4 space-y-2.5"
              >
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div
            data-ocid="tasks.empty_state"
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <ListChecks className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">
              No tasks here
            </h3>
            <p className="text-sm text-muted-foreground mb-5 max-w-xs">
              {searchQuery
                ? `No tasks match "${searchQuery}"`
                : activeView === "today"
                  ? "Nothing due today. Enjoy your day!"
                  : activeView === "overdue"
                    ? "You're all caught up — nothing overdue!"
                    : activeView === "completed"
                      ? "No completed tasks yet."
                      : "Get started by creating your first task."}
            </p>
            {!searchQuery &&
              activeView !== "today" &&
              activeView !== "overdue" &&
              activeView !== "completed" && (
                <Button
                  data-ocid="tasks.empty_state.create_button"
                  onClick={() => navigate({ to: "/tasks/new" })}
                  size="sm"
                  className="gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Create task
                </Button>
              )}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2" data-ocid="tasks.list">
            {tasks.map((task, idx) => (
              <TaskCard
                key={String(task.id)}
                task={task}
                index={idx + 1}
                categoryName={
                  task.categoryId
                    ? categoryMap.get(String(task.categoryId))
                    : undefined
                }
                onToggle={handleToggle}
                onEdit={handleEdit}
                onDelete={(id) => setDeleteId(id)}
              />
            ))}
          </div>
        )}
      </div>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(v) => !v && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="task_delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete task?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The task will be permanently
              deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="task_delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="task_delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
