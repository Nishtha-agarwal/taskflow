import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import React from "react";
import { useIsMobile } from "../hooks/use-mobile";
import type { SidebarView } from "../types";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

interface LayoutProps {
  children: React.ReactNode;
  activeView: SidebarView;
  onViewChange: (view: SidebarView) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export default function Layout({
  children,
  activeView,
  onViewChange,
  searchQuery,
  onSearchChange,
}: LayoutProps) {
  const { identity } = useInternetIdentity();
  const isMobile = useIsMobile();
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);

  if (!identity) return null;

  const handleViewChange = (view: SidebarView) => {
    onViewChange(view);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* Top navigation bar */}
      <TopBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onMenuToggle={() => setMobileSidebarOpen(true)}
        isMobile={isMobile}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        {!isMobile && (
          <aside className="w-64 shrink-0 border-r border-border bg-sidebar flex flex-col overflow-y-auto animate-slide-in-left">
            <Sidebar activeView={activeView} onViewChange={handleViewChange} />
          </aside>
        )}

        {/* Mobile sidebar */}
        {isMobile && (
          <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
            <SheetContent
              side="left"
              className="w-64 p-0 bg-sidebar border-r border-border"
            >
              <Sidebar
                activeView={activeView}
                onViewChange={handleViewChange}
              />
            </SheetContent>
          </Sheet>
        )}

        {/* Main content */}
        <main className="flex-1 overflow-y-auto bg-background animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
