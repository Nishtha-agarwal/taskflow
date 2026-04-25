import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  ListChecks,
  Plus,
  TrendingUp,
} from "lucide-react";
import React from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { useCategories } from "../hooks/useCategories";
import {
  useCreateTask,
  useDashboardSummary,
  useTasks,
} from "../hooks/useTasks";
import type { SidebarView, Task } from "../types";
import { Priority, Status } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function tsToDate(ts: bigint): Date {
  return new Date(Number(ts / 1_000_000n));
}

function formatDate(ts: bigint): string {
  const d = tsToDate(ts);
  const now = new Date();
  const diff = Math.round((d.getTime() - now.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function isOverdue(ts: bigint, status: Status): boolean {
  return status !== Status.completed && tsToDate(ts) < new Date();
}

function isDueWithin7Days(ts: bigint, status: Status): boolean {
  if (status === Status.completed) return false;
  const d = tsToDate(ts);
  const now = new Date();
  const in7 = new Date(now.getTime() + 7 * 86400000);
  return d >= now && d <= in7;
}

const PRIORITY_STYLES: Record<Priority, string> = {
  [Priority.high]: "task-badge task-priority-high",
  [Priority.medium]: "task-badge task-priority-medium",
  [Priority.low]: "task-badge task-priority-low",
};

const PRIORITY_DOT: Record<Priority, string> = {
  [Priority.high]: "bg-destructive",
  [Priority.medium]: "bg-accent",
  [Priority.low]: "bg-muted-foreground",
};

// ─── Progress Ring ────────────────────────────────────────────────────────────

function ProgressRing({
  pct,
  size = 88,
}: {
  pct: number;
  size?: number;
}) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg
      width={size}
      height={size}
      className="-rotate-90"
      role="img"
      aria-label={`Progress: ${pct}%`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="oklch(var(--border))"
        strokeWidth={8}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="oklch(var(--primary))"
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        style={{
          transition: "stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)",
        }}
      />
    </svg>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent: string;
  ocid: string;
}

function StatCard({ label, value, icon, accent, ocid }: StatCardProps) {
  return (
    <div
      data-ocid={ocid}
      className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 hover:shadow-md transition-smooth"
    >
      <div
        className={cn(
          "w-11 h-11 rounded-lg flex items-center justify-center shrink-0",
          accent,
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-display font-bold text-foreground tabular-nums">
          {value}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 truncate">{label}</p>
      </div>
    </div>
  );
}

// ─── Upcoming Task Row ────────────────────────────────────────────────────────

interface UpcomingTaskRowProps {
  task: Task;
  index: number;
  categoryName?: string;
}

function UpcomingTaskRow({ task, index, categoryName }: UpcomingTaskRowProps) {
  const overdue = task.dueDate ? isOverdue(task.dueDate, task.status) : false;
  return (
    <div
      data-ocid={`dashboard.upcoming_task.item.${index}`}
      className="flex items-center gap-3 py-3 border-b border-border/60 last:border-0 group"
    >
      {/* Priority dot */}
      <span
        className={cn(
          "w-2 h-2 rounded-full shrink-0",
          PRIORITY_DOT[task.priority],
        )}
        title={`${task.priority} priority`}
      />
      {/* Title + category */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {task.title}
        </p>
        {categoryName && (
          <p className="text-xs text-muted-foreground">{categoryName}</p>
        )}
      </div>
      {/* Due date */}
      {task.dueDate && (
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md shrink-0",
            overdue
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-muted-foreground",
          )}
        >
          <Calendar className="w-3 h-3" />
          {formatDate(task.dueDate)}
        </span>
      )}
      <span
        className={cn("task-badge shrink-0", PRIORITY_STYLES[task.priority])}
      >
        {task.priority}
      </span>
    </div>
  );
}

// ─── Quick Create Dialog ──────────────────────────────────────────────────────

interface QuickCreateDialogProps {
  open: boolean;
  onClose: () => void;
  categories: Array<{ id: bigint; name: string }>;
}

function QuickCreateDialog({
  open,
  onClose,
  categories,
}: QuickCreateDialogProps) {
  const createTask = useCreateTask();
  const [title, setTitle] = React.useState("");
  const [priority, setPriority] = React.useState<Priority>(Priority.medium);
  const [categoryId, setCategoryId] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [description, setDescription] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      setTitle("");
      setPriority(Priority.medium);
      setCategoryId("");
      setDueDate("");
      setDescription("");
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await createTask.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        priority,
        categoryId: categoryId ? BigInt(categoryId) : undefined,
        dueDate: dueDate
          ? BigInt(new Date(dueDate).getTime()) * 1_000_000n
          : undefined,
      });
      toast.success("Task created");
      onClose();
    } catch {
      toast.error("Failed to create task");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-md"
        data-ocid="dashboard.create_task.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display">Create new task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="qc-title">Title</Label>
            <Input
              data-ocid="dashboard.create_task.title.input"
              id="qc-title"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qc-desc">Description</Label>
            <Textarea
              data-ocid="dashboard.create_task.description.textarea"
              id="qc-desc"
              placeholder="Add details (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v as Priority)}
              >
                <SelectTrigger data-ocid="dashboard.create_task.priority.select">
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
                value={categoryId || "none"}
                onValueChange={(v) => setCategoryId(v === "none" ? "" : v)}
              >
                <SelectTrigger data-ocid="dashboard.create_task.category.select">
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
            <Label htmlFor="qc-due">Due date</Label>
            <Input
              data-ocid="dashboard.create_task.due_date.input"
              id="qc-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              data-ocid="dashboard.create_task.cancel_button"
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              data-ocid="dashboard.create_task.submit_button"
              type="submit"
              disabled={createTask.isPending || !title.trim()}
            >
              {createTask.isPending && (
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
              )}
              Create task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [activeView, setActiveView] = React.useState<SidebarView>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);

  const { data: summary, isLoading: summaryLoading } = useDashboardSummary();
  const { data: allTasks = [], isLoading: tasksLoading } = useTasks({});
  const { data: categories = [] } = useCategories();

  const categoryMap = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(String(c.id), c.name);
    return m;
  }, [categories]);

  const upcomingTasks = React.useMemo(() => {
    return allTasks
      .filter((t) => t.dueDate && isDueWithin7Days(t.dueDate, t.status))
      .sort((a, b) => {
        if (!a.dueDate || !b.dueDate) return 0;
        return Number(a.dueDate - b.dueDate);
      })
      .slice(0, 8);
  }, [allTasks]);

  const total = summary ? Number(summary.totalTasks) : 0;
  const completed = summary ? Number(summary.completedCount) : 0;
  const pending = summary ? Number(summary.pendingCount) : 0;
  const overdue = summary ? Number(summary.overdueCount) : 0;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const isLoading = summaryLoading || tasksLoading;

  return (
    <Layout
      activeView={activeView}
      onViewChange={setActiveView}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div
        className="p-6 max-w-5xl mx-auto space-y-8"
        data-ocid="dashboard.page"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
              Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <Button
            data-ocid="dashboard.create_task.primary_button"
            onClick={() => setCreateOpen(true)}
            className="gap-2 font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New task
          </Button>
        </div>

        {/* Summary section */}
        <section data-ocid="dashboard.summary.section">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Overview
            </h2>
          </div>

          {isLoading ? (
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
              data-ocid="dashboard.summary.loading_state"
            >
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-card border border-border rounded-xl p-5 space-y-2"
                >
                  <Skeleton className="h-9 w-9 rounded-lg" />
                  <Skeleton className="h-7 w-12" />
                  <Skeleton className="h-3 w-20" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                ocid="dashboard.stat.total"
                label="Total Tasks"
                value={total}
                icon={<ListChecks className="w-5 h-5 text-primary" />}
                accent="bg-primary/10"
              />
              <StatCard
                ocid="dashboard.stat.completed"
                label="Completed"
                value={completed}
                icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                accent="bg-emerald-500/10"
              />
              <StatCard
                ocid="dashboard.stat.pending"
                label="Pending"
                value={pending}
                icon={<Clock className="w-5 h-5 text-accent" />}
                accent="bg-accent/10"
              />
              <StatCard
                ocid="dashboard.stat.overdue"
                label="Overdue"
                value={overdue}
                icon={<AlertTriangle className="w-5 h-5 text-destructive" />}
                accent="bg-destructive/10"
              />
            </div>
          )}
        </section>

        {/* Progress + Upcoming */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Progress card */}
          <div
            data-ocid="dashboard.progress.card"
            className="bg-card border border-border rounded-xl p-6 flex flex-col items-center justify-center gap-3"
          >
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider self-start w-full">
              Completion
            </h2>
            {isLoading ? (
              <Skeleton className="w-[88px] h-[88px] rounded-full" />
            ) : (
              <div className="relative flex items-center justify-center">
                <ProgressRing pct={pct} />
                <span className="absolute font-display text-2xl font-bold text-foreground">
                  {pct}%
                </span>
              </div>
            )}
            {!isLoading && (
              <div className="w-full space-y-2 mt-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Completed</span>
                  <span className="font-medium text-foreground tabular-nums">
                    {completed}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-smooth"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Remaining</span>
                  <span className="font-medium text-foreground tabular-nums">
                    {pending}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Upcoming tasks */}
          <div
            data-ocid="dashboard.upcoming.section"
            className="lg:col-span-2 bg-card border border-border rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  Upcoming (7 days)
                </h2>
              </div>
              {upcomingTasks.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {upcomingTasks.length}
                </Badge>
              )}
            </div>

            {isLoading ? (
              <div
                className="space-y-3"
                data-ocid="dashboard.upcoming.loading_state"
              >
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 py-2">
                    <Skeleton className="w-2 h-2 rounded-full" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-5 w-16 rounded-md" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                  </div>
                ))}
              </div>
            ) : upcomingTasks.length === 0 ? (
              <div
                data-ocid="dashboard.upcoming.empty_state"
                className="flex flex-col items-center justify-center py-8 text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-3">
                  <Calendar className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  Nothing due this week
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Enjoy your clear schedule!
                </p>
              </div>
            ) : (
              <div data-ocid="dashboard.upcoming.list">
                {upcomingTasks.map((task, idx) => (
                  <UpcomingTaskRow
                    key={String(task.id)}
                    task={task}
                    index={idx + 1}
                    categoryName={
                      task.categoryId
                        ? categoryMap.get(String(task.categoryId))
                        : undefined
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <QuickCreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        categories={categories}
      />
    </Layout>
  );
}
