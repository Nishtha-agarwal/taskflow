import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import React from "react";
import { toast } from "sonner";
import { useCreateTask, useUpdateTask } from "../hooks/useTasks";
import type { Task } from "../types";
import { Priority } from "../types";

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

interface TaskFormDialogProps {
  open: boolean;
  onClose: () => void;
  editTask?: Task | null;
  categories: Array<{ id: bigint; name: string }>;
}

export default function TaskFormDialog({
  open,
  onClose,
  editTask,
  categories,
}: TaskFormDialogProps) {
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const isEditing = !!editTask;

  const [form, setForm] = React.useState<TaskFormValues>({
    title: "",
    description: "",
    priority: Priority.medium,
    categoryId: "",
    dueDate: "",
  });

  React.useEffect(() => {
    if (editTask) {
      setForm({
        title: editTask.title,
        description: editTask.description,
        priority: editTask.priority,
        categoryId: editTask.categoryId ? String(editTask.categoryId) : "",
        dueDate: editTask.dueDate
          ? tsToDate(editTask.dueDate).toISOString().split("T")[0]
          : "",
      });
    } else {
      setForm({
        title: "",
        description: "",
        priority: Priority.medium,
        categoryId: "",
        dueDate: "",
      });
    }
  }, [editTask]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const dueDate = form.dueDate
      ? BigInt(new Date(form.dueDate).getTime()) * 1_000_000n
      : undefined;
    const categoryId = form.categoryId ? BigInt(form.categoryId) : undefined;

    try {
      if (isEditing && editTask) {
        await updateTask.mutateAsync({
          id: editTask.id,
          title: form.title.trim(),
          description: form.description.trim(),
          priority: form.priority,
          categoryId,
          dueDate,
        });
        toast.success("Task updated");
      } else {
        await createTask.mutateAsync({
          title: form.title.trim(),
          description: form.description.trim(),
          priority: form.priority,
          categoryId,
          dueDate,
        });
        toast.success("Task created");
      }
      onClose();
    } catch {
      toast.error("Something went wrong");
    }
  };

  const isPending = createTask.isPending || updateTask.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="task_form.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">
            {isEditing ? "Edit task" : "Create new task"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Title</Label>
            <Input
              data-ocid="task_form.title.input"
              id="task-title"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              required
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-desc">Description</Label>
            <Textarea
              data-ocid="task_form.description.textarea"
              id="task-desc"
              placeholder="Add details (optional)"
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              rows={3}
              className="resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, priority: v as Priority }))
                }
              >
                <SelectTrigger data-ocid="task_form.priority.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Priority.high}>🔴 High</SelectItem>
                  <SelectItem value={Priority.medium}>🟠 Medium</SelectItem>
                  <SelectItem value={Priority.low}>🔵 Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={form.categoryId || "none"}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    categoryId: v === "none" ? "" : v,
                  }))
                }
              >
                <SelectTrigger data-ocid="task_form.category.select">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={String(c.id)} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-due">Due date</Label>
            <Input
              data-ocid="task_form.due_date.input"
              id="task-due"
              type="date"
              value={form.dueDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, dueDate: e.target.value }))
              }
            />
          </div>
          <DialogFooter>
            <Button
              data-ocid="task_form.cancel_button"
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              data-ocid="task_form.submit_button"
              type="submit"
              disabled={isPending || !form.title.trim()}
            >
              {isPending && (
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
              )}
              {isEditing ? "Save changes" : "Create task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
