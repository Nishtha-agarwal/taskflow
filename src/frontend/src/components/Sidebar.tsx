import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  CheckSquare,
  FolderOpen,
  LayoutDashboard,
  LayoutGrid,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import React from "react";
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useRenameCategory,
} from "../hooks/useCategories";
import { useDashboardSummary } from "../hooks/useTasks";
import type { SidebarView } from "../types";

interface SidebarProps {
  activeView: SidebarView;
  onViewChange: (view: SidebarView) => void;
}

interface NavItem {
  id: SidebarView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

function SidebarItem({
  id,
  label,
  icon: Icon,
  count,
  isActive,
  onClick,
}: NavItem & { isActive: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      data-ocid={`sidebar.${typeof id === "string" ? id : "category"}.link`}
      onClick={onClick}
      className={cn(
        "relative w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-smooth group",
        isActive
          ? "text-primary bg-primary/8"
          : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent",
      )}
    >
      {isActive && <span className="sidebar-active-indicator" />}
      <Icon
        className={cn(
          "w-4 h-4 shrink-0",
          isActive
            ? "text-primary"
            : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground",
        )}
      />
      <span className="flex-1 text-left truncate">{label}</span>
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            "text-xs font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center",
            isActive
              ? "bg-primary/15 text-primary"
              : "bg-sidebar-accent text-sidebar-accent-foreground",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default function Sidebar({ activeView, onViewChange }: SidebarProps) {
  const { data: categories, isLoading: loadingCategories } = useCategories();
  const { data: summary } = useDashboardSummary();
  const createCategory = useCreateCategory();
  const renameCategory = useRenameCategory();
  const deleteCategory = useDeleteCategory();
  const [editingId, setEditingId] = React.useState<bigint | null>(null);
  const [editingName, setEditingName] = React.useState("");
  const [newCatName, setNewCatName] = React.useState("");
  const [showNewCat, setShowNewCat] = React.useState(false);
  const editInputRef = React.useRef<HTMLInputElement>(null);
  const newCatInputRef = React.useRef<HTMLInputElement>(null);
  const routerState = useRouterState();
  const isDashboard = routerState.location.pathname === "/dashboard";

  React.useEffect(() => {
    if (editingId !== null) editInputRef.current?.focus();
  }, [editingId]);

  React.useEffect(() => {
    if (showNewCat) newCatInputRef.current?.focus();
  }, [showNewCat]);

  const isViewActive = (view: SidebarView) => {
    if (typeof view === "object" && typeof activeView === "object") {
      return (
        "categoryId" in view &&
        "categoryId" in activeView &&
        view.categoryId === activeView.categoryId
      );
    }
    return view === activeView;
  };

  const handleRenameSubmit = (categoryId: bigint) => {
    if (editingName.trim()) {
      renameCategory.mutate({ categoryId, newName: editingName.trim() });
    }
    setEditingId(null);
    setEditingName("");
  };

  const handleNewCatSubmit = () => {
    if (newCatName.trim()) {
      createCategory.mutate(newCatName.trim());
    }
    setNewCatName("");
    setShowNewCat(false);
  };

  const navItems: NavItem[] = [
    {
      id: "all",
      label: "All Tasks",
      icon: LayoutGrid,
      count: Number(summary?.totalTasks ?? 0),
    },
    { id: "today", label: "Today", icon: Calendar },
    {
      id: "overdue",
      label: "Overdue",
      icon: AlertCircle,
      count: Number(summary?.overdueCount ?? 0),
    },
    {
      id: "completed",
      label: "Completed",
      icon: CheckCircle2,
      count: Number(summary?.completedCount ?? 0),
    },
  ];

  return (
    <div className="flex flex-col h-full py-4">
      {/* App brand area */}
      <div className="px-4 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center shadow-sm">
            <CheckSquare className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display font-semibold text-base text-sidebar-foreground tracking-tight">
            TaskFlow
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-2 space-y-0.5" data-ocid="sidebar.nav">
        {/* Dashboard link */}
        <Link
          to="/dashboard"
          data-ocid="sidebar.dashboard.link"
          className={cn(
            "relative w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-smooth group",
            isDashboard
              ? "text-primary bg-primary/8"
              : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent",
          )}
        >
          {isDashboard && <span className="sidebar-active-indicator" />}
          <LayoutDashboard
            className={cn(
              "w-4 h-4 shrink-0",
              isDashboard
                ? "text-primary"
                : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground",
            )}
          />
          <span className="flex-1 text-left truncate">Dashboard</span>
        </Link>
        {navItems.map((item) => (
          <SidebarItem
            key={typeof item.id === "string" ? item.id : "cat"}
            {...item}
            isActive={!isDashboard && isViewActive(item.id)}
            onClick={() => onViewChange(item.id)}
          />
        ))}
      </nav>

      {/* Divider */}
      <div className="mx-4 my-4 border-t border-sidebar-border" />

      {/* Categories section */}
      <div className="flex-1 overflow-y-auto px-2">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider">
            Categories
          </span>
          <Button
            data-ocid="sidebar.add_category.button"
            variant="ghost"
            size="icon"
            className="h-5 w-5 text-sidebar-foreground/40 hover:text-primary hover:bg-primary/10"
            onClick={() => setShowNewCat(true)}
          >
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>

        {loadingCategories ? (
          <div className="space-y-1.5 px-1">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-8 rounded-md" />
            ))}
          </div>
        ) : (
          <div className="space-y-0.5" data-ocid="sidebar.categories.list">
            {categories?.map((cat, idx) => (
              <div
                key={String(cat.id)}
                data-ocid={`sidebar.category.item.${idx + 1}`}
                className={cn(
                  "relative flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-smooth group",
                  isViewActive({ categoryId: cat.id })
                    ? "text-primary bg-primary/8"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent",
                )}
              >
                {isViewActive({ categoryId: cat.id }) && (
                  <span className="sidebar-active-indicator" />
                )}
                {editingId === cat.id ? (
                  <input
                    ref={editInputRef}
                    data-ocid={`sidebar.category.rename_input.${idx + 1}`}
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => handleRenameSubmit(cat.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleRenameSubmit(cat.id);
                      if (e.key === "Escape") {
                        setEditingId(null);
                        setEditingName("");
                      }
                    }}
                    className="flex-1 bg-transparent border-b border-primary outline-none text-sidebar-foreground text-sm"
                  />
                ) : (
                  <>
                    <FolderOpen
                      className={cn(
                        "w-4 h-4 shrink-0",
                        isViewActive({ categoryId: cat.id })
                          ? "text-primary"
                          : "text-sidebar-foreground/40",
                      )}
                    />
                    <button
                      type="button"
                      className="flex-1 text-left truncate"
                      onClick={() => onViewChange({ categoryId: cat.id })}
                    >
                      {cat.name}
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          data-ocid={`sidebar.category.menu.${idx + 1}`}
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 opacity-0 group-hover:opacity-100 text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem
                          data-ocid={`sidebar.category.rename_button.${idx + 1}`}
                          onClick={() => {
                            setEditingId(cat.id);
                            setEditingName(cat.name);
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5 mr-2" /> Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          data-ocid={`sidebar.category.delete_button.${idx + 1}`}
                          className="text-destructive focus:text-destructive"
                          onClick={() => deleteCategory.mutate(cat.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </div>
            ))}

            {showNewCat && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-sidebar-accent">
                <FolderOpen className="w-4 h-4 text-sidebar-foreground/40 shrink-0" />
                <input
                  ref={newCatInputRef}
                  data-ocid="sidebar.new_category.input"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Category name"
                  onBlur={handleNewCatSubmit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleNewCatSubmit();
                    if (e.key === "Escape") {
                      setShowNewCat(false);
                      setNewCatName("");
                    }
                  }}
                  className="flex-1 bg-transparent outline-none text-sm text-sidebar-foreground placeholder:text-sidebar-foreground/40"
                />
              </div>
            )}

            {!categories?.length && !showNewCat && (
              <p
                data-ocid="sidebar.categories.empty_state"
                className="text-xs text-sidebar-foreground/40 px-1 py-2"
              >
                No categories yet
              </p>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 pt-4 border-t border-sidebar-border mt-auto">
        <p className="text-[10px] text-sidebar-foreground/30 leading-relaxed">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-primary transition-colors"
          >
            Built with caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
