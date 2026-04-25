import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { LogOut, Menu, Search } from "lucide-react";
import { CheckSquare } from "lucide-react";

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onMenuToggle?: () => void;
  isMobile?: boolean;
}

export default function TopBar({
  searchQuery,
  onSearchChange,
  onMenuToggle,
  isMobile,
}: TopBarProps) {
  const { identity, clear, loginStatus } = useInternetIdentity();

  const principalText = identity?.getPrincipal().toText() ?? "";
  const shortPrincipal =
    principalText.length > 10
      ? `${principalText.slice(0, 5)}...${principalText.slice(-3)}`
      : principalText;

  return (
    <header className="h-14 bg-card border-b border-border flex items-center gap-3 px-4 shrink-0 shadow-xs z-10">
      {/* Mobile menu toggle */}
      {isMobile && (
        <Button
          data-ocid="topbar.menu_toggle.button"
          variant="ghost"
          size="icon"
          className="shrink-0 -ml-1"
          onClick={onMenuToggle}
        >
          <Menu className="w-5 h-5" />
        </Button>
      )}

      {/* Logo (desktop only) */}
      {!isMobile && (
        <div className="flex items-center gap-2 shrink-0 w-48">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
            <CheckSquare className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="font-display font-semibold text-sm tracking-tight text-foreground">
            TaskFlow
          </span>
        </div>
      )}

      {/* Search */}
      <div className="flex-1 max-w-lg relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          data-ocid="topbar.search.input"
          type="search"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 h-9 bg-background border-border focus:ring-primary/30 text-sm"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              data-ocid="topbar.user_menu.button"
              variant="ghost"
              className="flex items-center gap-2 h-9 px-2 hover:bg-muted/60"
            >
              <Avatar className="w-7 h-7">
                <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                  {principalText.slice(0, 2).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              {!isMobile && (
                <span className="text-sm font-medium text-foreground max-w-[100px] truncate">
                  {shortPrincipal || "User"}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <div className="px-2 py-1.5">
              <p className="text-xs text-muted-foreground">Signed in as</p>
              <p className="text-xs font-mono text-foreground truncate mt-0.5">
                {shortPrincipal}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuSeparator />
            <DropdownMenuItem
              data-ocid="topbar.logout.button"
              className="gap-2 text-destructive focus:text-destructive"
              onClick={() => clear()}
              disabled={loginStatus === "logging-in"}
            >
              <LogOut className="w-4 h-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
