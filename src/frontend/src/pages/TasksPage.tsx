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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  ArrowDownAZ,
  ArrowUpAZ,
  Calendar,
  CheckCircle2,
  Circle,
  Filter,
  ListChecks,
  Pencil,
  Plus,
  Search,
  SortAsc,
  Trash2,
  X,
} from "lucide-react";
import React from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import TaskFormDialog from "../components/TaskFormDialog";
import { useCategories } from "../hooks/useCategories";
import {
  useDeleteTask,
  useTasks,
  useToggleTaskStatus,
} from "../hooks/useTasks";
import type { SidebarView, Task } from "../types";
import { Priority, Status } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function tsToDate(ts: bigint): Date {
  return new Date(Number(ts / 1_000_000n));
}

function isOverdue(ts: bigint, status: Status): boolean {
  return status !== Status.completed && tsToDate(ts) < new Date();
}

function formatDate(ts: bigint): string {
  const d = tsToDate(ts);
  const now = new Date();
  const diff = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

type SortField = "dueDate" | "priority" | "createdAt";
type SortDir = "asc" | "desc";

const PRIORITY_ORDER: Record<Priority, number> = {
  [Priority.high]: 3,
  [Priority.medium]: 2,
  [Priority.low]: 1,
};

const PRIORITY_LABELS: Record<Priority, string> = {
  [Priority.high]: "High",
  [Priority.medium]: "Medium",
  [Priority.low]: "Low",
};

function sortTasks(tasks: Task[], field: SortField, dir: SortDir): Task[] {
  return [...tasks].sort((a, b) => {
    let cmp = 0;
    if (field === "dueDate") {
      const aDate = a.dueDate ? Number(a.dueDate) : Number.MAX_SAFE_INTEGER;
      const bDate = b.dueDate ? Number(b.dueDate) : Number.MAX_SAFE_INTEGER;
      cmp = aDate - bDate;
    } else if (field === "priority") {
      cmp = PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
    } else {
      cmp = Number(a.createdAt) - Number(b.createdAt);
    }
    return dir === "asc" ? cmp : -cmp;
  });
}

// ─── Priority Badge ────────────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        "task-badge",
        priority === Priority.high && "task-priority-high",
        priority === Priority.medium && "task-priority-medium",
        priority === Priority.low && "task-priority-low",
      )}
    >
      {priority === Priority.high && "🔴"}
      {priority === Priority.medium && "🟠"}
      {priority === Priority.low && "🔵"} {PRIORITY_LABELS[priority]}
    </span>
  );
}

// ─── Task Row ──────────────────────────────────────────────────────────────────

interface TaskRowProps {
  task: Task;
  index: number;
  categoryName?: string;
  onToggle: (id: bigint) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: bigint) => void;
}

function TaskRow({
  task,
  index,
  categoryName,
  onToggle,
  onEdit,
  onDelete,
}: TaskRowProps) {
  const isCompleted = task.status === Status.completed;
  const hasOverdue = task.dueDate
    ? isOverdue(task.dueDate, task.status)
    : false;

  return (
    <button
      type="button"
      data-ocid={`tasks.item.${index}`}
      className={cn(
        "task-card group relative cursor-pointer w-full text-left",
        isCompleted && "opacity-60",
      )}
      onClick={() => onEdit(task)}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <div className="mt-0.5 shrink-0">
          <Checkbox
            data-ocid={`tasks.checkbox.${index}`}
            checked={isCompleted}
            onCheckedChange={() => onToggle(task.id)}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              "font-medium text-sm text-foreground leading-snug truncate",
              isCompleted && "line-through text-muted-foreground",
            )}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              {task.description}
            </p>
          )}

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {task.dueDate && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md font-medium",
                  hasOverdue
                    ? "bg-destructive/10 text-destructive"
                    : isCompleted
                      ? "bg-muted text-muted-foreground"
                      : "bg-primary/8 text-primary",
                )}
              >
                <Calendar className="w-3 h-3" />
                {formatDate(task.dueDate)}
              </span>
            )}
            <PriorityBadge priority={task.priority} />
            {categoryName && (
              <Badge variant="secondary" className="text-xs py-0 h-5">
                {categoryName}
              </Badge>
            )}
            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-xs text-primary font-medium">
                <CheckCircle2 className="w-3 h-3" />
                Done
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <Button
            data-ocid={`tasks.edit_button.${index}`}
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            aria-label="Edit task"
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button
            data-ocid={`tasks.delete_button.${index}`}
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            aria-label="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </button>
  );
}

// ─── Filter / Sort Bar ────────────────────────────────────────────────────────

interface FilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: "all" | "pending" | "completed";
  onStatusChange: (v: "all" | "pending" | "completed") => void;
  priorityFilter: "all" | Priority;
  onPriorityChange: (v: "all" | Priority) => void;
  categoryFilter: "all" | string;
  onCategoryChange: (v: "all" | string) => void;
  sortField: SortField;
  onSortFieldChange: (v: SortField) => void;
  sortDir: SortDir;
  onSortDirToggle: () => void;
  categories: Array<{ id: bigint; name: string }>;
  resultCount: number;
  totalCount: number;
}

function FilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  categoryFilter,
  onCategoryChange,
  sortField,
  onSortFieldChange,
  sortDir,
  onSortDirToggle,
  categories,
  resultCount,
  totalCount,
}: FilterBarProps) {
  const hasActiveFilters =
    search !== "" ||
    statusFilter !== "all" ||
    priorityFilter !== "all" ||
    categoryFilter !== "all";

  const clearAll = () => {
    onSearchChange("");
    onStatusChange("all");
    onPriorityChange("all");
    onCategoryChange("all");
  };

  return (
    <div className="space-y-3 mb-5">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          data-ocid="tasks.search_input"
          placeholder="Search tasks by title or description…"
          className="pl-9 bg-card border-border focus-visible:ring-primary/30"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {search && (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filter + Sort row */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground shrink-0">
          <Filter className="w-3.5 h-3.5" />
          Filter
        </span>

        {/* Status */}
        <div className="flex items-center rounded-lg border border-border bg-card overflow-hidden text-xs font-medium">
          {(["all", "pending", "completed"] as const).map((s) => (
            <button
              type="button"
              key={s}
              data-ocid={`tasks.status_filter.${s}`}
              onClick={() => onStatusChange(s)}
              className={cn(
                "px-3 py-1.5 transition-colors capitalize",
                statusFilter === s
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted",
              )}
            >
              {s === "all" ? (
                "All"
              ) : s === "pending" ? (
                <span className="flex items-center gap-1">
                  <Circle className="w-3 h-3" /> Pending
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Done
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Priority filter */}
        <Select
          value={priorityFilter}
          onValueChange={(v) => onPriorityChange(v as "all" | Priority)}
        >
          <SelectTrigger
            data-ocid="tasks.priority_filter.select"
            className="h-8 text-xs w-32 bg-card"
          >
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value={Priority.high}>🔴 High</SelectItem>
            <SelectItem value={Priority.medium}>🟠 Medium</SelectItem>
            <SelectItem value={Priority.low}>🔵 Low</SelectItem>
          </SelectContent>
        </Select>

        {/* Category filter */}
        {categories.length > 0 && (
          <Select value={categoryFilter} onValueChange={onCategoryChange}>
            <SelectTrigger
              data-ocid="tasks.category_filter.select"
              className="h-8 text-xs w-36 bg-card"
            >
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={String(c.id)} value={String(c.id)}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Divider */}
        <span className="h-5 w-px bg-border shrink-0" />

        {/* Sort */}
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground shrink-0">
          <SortAsc className="w-3.5 h-3.5" />
          Sort
        </span>
        <Select
          value={sortField}
          onValueChange={(v) => onSortFieldChange(v as SortField)}
        >
          <SelectTrigger
            data-ocid="tasks.sort_field.select"
            className="h-8 text-xs w-32 bg-card"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dueDate">Due date</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
            <SelectItem value="createdAt">Created date</SelectItem>
          </SelectContent>
        </Select>
        <Button
          data-ocid="tasks.sort_dir.toggle"
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0 bg-card"
          onClick={onSortDirToggle}
          aria-label={sortDir === "asc" ? "Sort ascending" : "Sort descending"}
        >
          {sortDir === "asc" ? (
            <ArrowUpAZ className="w-3.5 h-3.5" />
          ) : (
            <ArrowDownAZ className="w-3.5 h-3.5" />
          )}
        </Button>

        {/* Clear filters */}
        {hasActiveFilters && (
          <Button
            data-ocid="tasks.clear_filters.button"
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1"
            onClick={clearAll}
          >
            <X className="w-3 h-3" /> Clear filters
          </Button>
        )}

        {/* Result count */}
        {hasActiveFilters && (
          <span className="ml-auto text-xs text-muted-foreground">
            {resultCount} of {totalCount} tasks
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Loading Skeletons ────────────────────────────────────────────────────────

function TaskSkeletons() {
  return (
    <div className="space-y-2.5" data-ocid="tasks.loading_state">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-lg p-4 flex items-start gap-3"
        >
          <Skeleton className="w-4 h-4 rounded mt-0.5 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
  onCreateTask: () => void;
}

function EmptyState({
  hasFilters,
  onClearFilters,
  onCreateTask,
}: EmptyStateProps) {
  return (
    <div
      data-ocid="tasks.empty_state"
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mb-4 border border-border">
        <ListChecks className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="font-semibold text-foreground mb-1 font-display">
        {hasFilters ? "No matching tasks" : "No tasks yet"}
      </h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs">
        {hasFilters
          ? "Try adjusting your filters or search query to find what you're looking for."
          : "Create your first task to get started with your productivity journey."}
      </p>
      {hasFilters ? (
        <Button
          data-ocid="tasks.empty_state.clear_button"
          variant="outline"
          size="sm"
          onClick={onClearFilters}
          className="gap-1.5"
        >
          <X className="w-3.5 h-3.5" /> Clear filters
        </Button>
      ) : (
        <Button
          data-ocid="tasks.empty_state.create_button"
          size="sm"
          onClick={onCreateTask}
          className="gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Create task
        </Button>
      )}
    </div>
  );
}

// ─── Tasks Page ───────────────────────────────────────────────────────────────

export default function TasksPage() {
  const [activeView, setActiveView] = React.useState<SidebarView>("all");
  const [globalSearch, setGlobalSearch] = React.useState("");

  // Local filter state (additional to sidebar view)
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | "pending" | "completed"
  >("all");
  const [priorityFilter, setPriorityFilter] = React.useState<"all" | Priority>(
    "all",
  );
  const [categoryFilter, setCategoryFilter] = React.useState<"all" | string>(
    "all",
  );
  const [sortField, setSortField] = React.useState<SortField>("dueDate");
  const [sortDir, setSortDir] = React.useState<SortDir>("asc");

  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTask, setEditTask] = React.useState<Task | null>(null);
  const [deleteId, setDeleteId] = React.useState<bigint | null>(null);

  const { data: categories = [] } = useCategories();
  const toggleTask = useToggleTaskStatus();
  const deleteTask = useDeleteTask();

  // Build backend filter — pass status/category/search through to backend
  const backendFilter = React.useMemo(() => {
    const f: Parameters<typeof useTasks>[0] = {};
    const effectiveSearch = search || globalSearch;
    if (effectiveSearch) f.searchText = effectiveSearch;
    if (statusFilter === "pending") f.status = Status.pending;
    else if (statusFilter === "completed") f.status = Status.completed;
    if (priorityFilter !== "all") f.priority = priorityFilter;
    if (categoryFilter !== "all") f.categoryId = BigInt(categoryFilter);
    return f;
  }, [search, globalSearch, statusFilter, priorityFilter, categoryFilter]);

  const { data: rawTasks = [], isLoading } = useTasks(backendFilter);

  const categoryMap = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(String(c.id), c.name);
    return m;
  }, [categories]);

  // Client-side sort
  const tasks = React.useMemo(
    () => sortTasks(rawTasks, sortField, sortDir),
    [rawTasks, sortField, sortDir],
  );

  const { data: allTasks = [] } = useTasks({});
  const totalCount = allTasks.length;

  const hasFilters =
    search !== "" ||
    globalSearch !== "" ||
    statusFilter !== "all" ||
    priorityFilter !== "all" ||
    categoryFilter !== "all";

  const clearAllFilters = () => {
    setSearch("");
    setGlobalSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCategoryFilter("all");
  };

  const handleToggle = async (id: bigint) => {
    try {
      await toggleTask.mutateAsync(id);
    } catch {
      toast.error("Failed to update task");
    }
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
      searchQuery={globalSearch}
      onSearchChange={setGlobalSearch}
    >
      <div className="p-6 max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1
              className="font-display text-2xl font-bold text-foreground tracking-tight"
              data-ocid="tasks_page.title"
            >
              All Tasks
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isLoading
                ? "Loading…"
                : hasFilters
                  ? `${tasks.length} of ${totalCount} tasks`
                  : `${totalCount} task${totalCount !== 1 ? "s" : ""}`}
            </p>
          </div>
          <Button
            data-ocid="tasks.create.primary_button"
            onClick={() => setCreateOpen(true)}
            className="gap-2 font-semibold shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            New task
          </Button>
        </div>

        {/* Filter + Sort bar */}
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          sortField={sortField}
          onSortFieldChange={setSortField}
          sortDir={sortDir}
          onSortDirToggle={() =>
            setSortDir((d) => (d === "asc" ? "desc" : "asc"))
          }
          categories={categories}
          resultCount={tasks.length}
          totalCount={totalCount}
        />

        {/* Task List */}
        {isLoading ? (
          <TaskSkeletons />
        ) : tasks.length === 0 ? (
          <EmptyState
            hasFilters={hasFilters}
            onClearFilters={clearAllFilters}
            onCreateTask={() => setCreateOpen(true)}
          />
        ) : (
          <div className="space-y-2.5" data-ocid="tasks.list">
            {tasks.map((task, idx) => (
              <TaskRow
                key={String(task.id)}
                task={task}
                index={idx + 1}
                categoryName={
                  task.categoryId
                    ? categoryMap.get(String(task.categoryId))
                    : undefined
                }
                onToggle={handleToggle}
                onEdit={(t) => setEditTask(t)}
                onDelete={(id) => setDeleteId(id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Task Form Dialog */}
      <TaskFormDialog
        open={createOpen || !!editTask}
        onClose={() => {
          setCreateOpen(false);
          setEditTask(null);
        }}
        editTask={editTask}
        categories={categories}
      />

      {/* Delete Confirmation */}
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
