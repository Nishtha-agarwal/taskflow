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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckSquare,
  Loader2,
  Tag,
  Trash2,
} from "lucide-react";
import React from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { useCategories } from "../hooks/useCategories";
import {
  useCreateTask,
  useDeleteTask,
  useTasks,
  useUpdateTask,
} from "../hooks/useTasks";
import type { Task } from "../types";
import { Priority } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function tsToDate(ts: bigint): Date {
  return new Date(Number(ts / 1_000_000n));
}

interface TaskFormValues {
  title: string;
  description: string;
  priority: Priority;
  categoryId: string;
  dueDate: string;
}

const defaultForm: TaskFormValues = {
  title: "",
  description: "",
  priority: Priority.medium,
  categoryId: "",
  dueDate: "",
};

function taskToForm(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    categoryId: task.categoryId ? String(task.categoryId) : "",
    dueDate: task.dueDate
      ? tsToDate(task.dueDate).toISOString().split("T")[0]
      : "",
  };
}

// ─── Priority Config ──────────────────────────────────────────────────────────

const PRIORITY_STYLES: Record<Priority, { dot: string; label: string }> = {
  [Priority.high]: { dot: "bg-destructive", label: "High" },
  [Priority.medium]: { dot: "bg-amber-400", label: "Medium" },
  [Priority.low]: { dot: "bg-primary/60", label: "Low" },
};

// ─── Field Section Wrapper ────────────────────────────────────────────────────

function FieldSection({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </Label>
      </div>
      {children}
    </div>
  );
}

// ─── Shared layout wrapper for this page ─────────────────────────────────────

function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <Layout
      activeView="all"
      onViewChange={() => {}}
      searchQuery=""
      onSearchChange={() => {}}
    >
      {children}
    </Layout>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface TaskDetailPageProps {
  taskId?: string; // undefined → create mode
}

export default function TaskDetailPage({ taskId }: TaskDetailPageProps) {
  const navigate = useNavigate();
  const isEditMode = !!taskId;

  const { data: allTasks = [], isLoading: tasksLoading } = useTasks({});
  const { data: categories = [], isLoading: catsLoading } = useCategories();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const existingTask = React.useMemo(
    () => (taskId ? allTasks.find((t) => String(t.id) === taskId) : undefined),
    [allTasks, taskId],
  );

  const [form, setForm] = React.useState<TaskFormValues>(defaultForm);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [titleError, setTitleError] = React.useState(false);

  React.useEffect(() => {
    if (existingTask) {
      setForm(taskToForm(existingTask));
    }
  }, [existingTask]);

  const isLoading = (isEditMode && tasksLoading) || catsLoading;
  const isMutating = createTask.isPending || updateTask.isPending;
  const isDeleting = deleteTask.isPending;

  const goBack = () => navigate({ to: "/" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setTitleError(true);
      return;
    }
    setTitleError(false);

    const dueDate = form.dueDate
      ? BigInt(new Date(form.dueDate).getTime()) * 1_000_000n
      : undefined;
    const categoryId = form.categoryId ? BigInt(form.categoryId) : undefined;

    try {
      if (isEditMode && existingTask) {
        await updateTask.mutateAsync({
          id: existingTask.id,
          title: form.title.trim(),
          description: form.description.trim(),
          priority: form.priority,
          categoryId,
          dueDate,
        });
        toast.success("Task updated successfully");
      } else {
        await createTask.mutateAsync({
          title: form.title.trim(),
          description: form.description.trim(),
          priority: form.priority,
          categoryId,
          dueDate,
        });
        toast.success("Task created successfully");
      }
      goBack();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const handleDelete = async () => {
    if (!existingTask) return;
    try {
      await deleteTask.mutateAsync(existingTask.id);
      toast.success("Task deleted");
      goBack();
    } catch {
      toast.error("Failed to delete task");
    } finally {
      setDeleteDialogOpen(false);
    }
  };

  // ─── Loading skeleton ──────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <PageLayout>
        <div
          className="p-6 max-w-2xl mx-auto"
          data-ocid="task_detail.loading_state"
        >
          <div className="flex items-center gap-3 mb-8">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-6 w-32" />
          </div>
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </PageLayout>
    );
  }

  // ─── Not found (edit mode only) ────────────────────────────────────────────
  if (isEditMode && !tasksLoading && !existingTask) {
    return (
      <PageLayout>
        <div
          className="p-6 max-w-2xl mx-auto"
          data-ocid="task_detail.error_state"
        >
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 group"
            data-ocid="task_detail.back_button"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to tasks
          </button>
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <AlertTriangle className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-foreground mb-1">
              Task not found
            </h3>
            <p className="text-sm text-muted-foreground mb-5">
              This task may have been deleted or the link is invalid.
            </p>
            <Button onClick={goBack} variant="outline" size="sm">
              Return to tasks
            </Button>
          </div>
        </div>
      </PageLayout>
    );
  }

  // ─── Form ──────────────────────────────────────────────────────────────────
  return (
    <PageLayout>
      <div className="p-6 max-w-2xl mx-auto" data-ocid="task_detail.page">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={goBack}
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-all group"
              data-ocid="task_detail.back_button"
              aria-label="Back to tasks"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <CheckSquare className="w-4 h-4 text-primary" />
              </div>
              <h1
                className="font-display text-xl font-bold text-foreground tracking-tight"
                data-ocid="task_detail.heading"
              >
                {isEditMode ? "Edit Task" : "New Task"}
              </h1>
            </div>
          </div>

          {isEditMode && (
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5"
              onClick={() => setDeleteDialogOpen(true)}
              data-ocid="task_detail.delete_button"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              Delete
            </Button>
          )}
        </div>

        {/* Form card */}
        <form onSubmit={handleSubmit} noValidate data-ocid="task_detail.form">
          <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="p-6 space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label
                  htmlFor="task-title"
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="task-title"
                  data-ocid="task_detail.title.input"
                  placeholder="What needs to be done?"
                  value={form.title}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, title: e.target.value }));
                    if (e.target.value.trim()) setTitleError(false);
                  }}
                  onBlur={() => {
                    if (!form.title.trim()) setTitleError(true);
                  }}
                  className={cn(
                    "h-11 text-base font-medium",
                    titleError &&
                      "border-destructive focus-visible:ring-destructive",
                  )}
                  autoFocus={!isEditMode}
                />
                {titleError && (
                  <p
                    className="text-xs text-destructive flex items-center gap-1"
                    data-ocid="task_detail.title.field_error"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    Title is required
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label
                  htmlFor="task-description"
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Description
                </Label>
                <Textarea
                  id="task-description"
                  data-ocid="task_detail.description.textarea"
                  placeholder="Add details, notes, or context (optional)"
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  rows={4}
                  className="resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Priority */}
                <FieldSection icon={Tag} label="Priority">
                  <Select
                    value={form.priority}
                    onValueChange={(v) =>
                      setForm((f) => ({ ...f, priority: v as Priority }))
                    }
                  >
                    <SelectTrigger
                      data-ocid="task_detail.priority.select"
                      className="h-10"
                    >
                      <SelectValue>
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "w-2 h-2 rounded-full",
                              PRIORITY_STYLES[form.priority].dot,
                            )}
                          />
                          {PRIORITY_STYLES[form.priority].label}
                        </span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {(
                        [
                          Priority.high,
                          Priority.medium,
                          Priority.low,
                        ] as Priority[]
                      ).map((p) => (
                        <SelectItem key={p} value={p}>
                          <span className="flex items-center gap-2">
                            <span
                              className={cn(
                                "w-2 h-2 rounded-full",
                                PRIORITY_STYLES[p].dot,
                              )}
                            />
                            {PRIORITY_STYLES[p].label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldSection>

                {/* Due Date */}
                <FieldSection icon={Calendar} label="Due Date">
                  <Input
                    id="task-due"
                    data-ocid="task_detail.due_date.input"
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, dueDate: e.target.value }))
                    }
                    className="h-10"
                  />
                </FieldSection>
              </div>

              {/* Category */}
              <FieldSection icon={Tag} label="Category">
                <Select
                  value={form.categoryId || "none"}
                  onValueChange={(v) =>
                    setForm((f) => ({
                      ...f,
                      categoryId: v === "none" ? "" : v,
                    }))
                  }
                >
                  <SelectTrigger
                    data-ocid="task_detail.category.select"
                    className="h-10"
                  >
                    <SelectValue placeholder="No category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">No category</span>
                    </SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={String(c.id)} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FieldSection>
            </div>

            {/* Form footer */}
            <div className="flex items-center justify-between gap-3 px-6 py-4 bg-muted/30 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                data-ocid="task_detail.cancel_button"
                disabled={isMutating}
                className="min-w-[80px]"
              >
                Cancel
              </Button>

              {(createTask.isError || updateTask.isError) && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="task_detail.form.error_state"
                >
                  <AlertTriangle className="w-3 h-3" />
                  Save failed — please try again
                </p>
              )}

              <Button
                type="submit"
                data-ocid="task_detail.save_button"
                disabled={isMutating}
                className="min-w-[120px] font-semibold"
              >
                {isMutating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving…
                  </>
                ) : isEditMode ? (
                  "Save changes"
                ) : (
                  "Create task"
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent data-ocid="task_detail.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete this task?
            </AlertDialogTitle>
            <AlertDialogDescription>
              <strong className="text-foreground font-medium">
                "{existingTask?.title}"
              </strong>{" "}
              will be permanently deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="task_detail.delete.cancel_button">
              Keep task
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="task_detail.delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : null}
              Delete task
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageLayout>
  );
}
