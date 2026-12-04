"use client";

import { useEffect, useState } from "react";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import DashboardSidebar from "@/components/dashboard/dashboard-sidebar";
import type {
  DashboardPlan,
  DashboardTeam,
  DashboardUser,
} from "@/lib/dashboard-types";

interface DashboardShellProps {
  user: DashboardUser;
  plans: DashboardPlan[];
  teams: DashboardTeam[];
  activeItem: string;
  onNavigate: (item: string) => void;
  onCreatePlan?: () => void;
  onCreateTeam?: () => void;
  canCreatePlan?: boolean;
  canCreateTeam?: boolean;
  createPlanLabel?: string;
  breadcrumbParent?: { label: string; href: string };
  children: React.ReactNode;
}

export default function DashboardShell({
  user,
  plans,
  teams,
  activeItem,
  onNavigate,
  onCreatePlan,
  onCreateTeam,
  canCreatePlan = true,
  canCreateTeam = true,
  createPlanLabel = "Create personal plan",
  breadcrumbParent,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSidebarOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="dashboard-shell">
      <DashboardSidebar
        isOpen={sidebarOpen}
        activeItem={activeItem}
        plans={plans}
        teams={teams}
        canCreatePlan={canCreatePlan}
        canCreateTeam={canCreateTeam}
        onClose={() => setSidebarOpen(false)}
        onCreatePlan={onCreatePlan}
        onCreateTeam={onCreateTeam}
        onNavigate={onNavigate}
      />
      <div className="dashboard-main">
        <DashboardHeader
          user={user}
          title={activeItem}
          createPlanLabel={createPlanLabel}
          onCreatePlan={onCreatePlan}
          breadcrumbParent={breadcrumbParent}
          isNavigationOpen={sidebarOpen}
          onToggleNavigation={() => setSidebarOpen((open) => !open)}
        />
        <main>{children}</main>
      </div>
    </div>
  );
}
