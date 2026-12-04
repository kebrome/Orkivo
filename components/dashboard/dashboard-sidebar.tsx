"use client";

import { useState } from "react";
import Link from "next/link";
import BrandMark from "@/components/brand-mark";
import { DashboardIcon } from "@/components/dashboard/dashboard-icon";
import type { DashboardPlan, DashboardTeam } from "@/lib/dashboard-types";

interface DashboardSidebarProps {
  isOpen: boolean;
  activeItem: string;
  plans: DashboardPlan[];
  teams: DashboardTeam[];
  canCreatePlan?: boolean;
  canCreateTeam?: boolean;
  onClose: () => void;
  onCreatePlan?: () => void;
  onCreateTeam?: () => void;
  onNavigate: (item: string) => void;
}

export default function DashboardSidebar({
  isOpen,
  activeItem,
  plans,
  teams,
  canCreatePlan = true,
  canCreateTeam = true,
  onClose,
  onCreatePlan,
  onCreateTeam,
  onNavigate,
}: DashboardSidebarProps) {
  const personalPlans = plans.filter((plan) => plan.type === "personal");

  return (
    <>
      <button
        className={`dashboard-backdrop${isOpen ? " is-visible" : ""}`}
        type="button"
        aria-label="Close navigation"
        tabIndex={isOpen ? 0 : -1}
        disabled={!isOpen}
        onClick={onClose}
      />
      <aside
        id="dashboard-sidebar"
        className={`dashboard-sidebar${isOpen ? " is-open" : ""}`}
        aria-label="Main navigation"
      >
        <div className="dashboard-sidebar-top">
          <BrandMark />
          <button
            className="dashboard-icon-button dashboard-sidebar-close"
            type="button"
            aria-label="Close navigation"
            aria-controls="dashboard-sidebar"
            onClick={onClose}
          >
            <DashboardIcon name="close" />
          </button>
        </div>

        <nav className="dashboard-nav">
          <a
            className={`dashboard-nav-link${activeItem === "Overview" ? " is-active" : ""}`}
            href="/dashboard"
            aria-current={activeItem === "Overview" ? "page" : undefined}
            onClick={() => {
              onNavigate("Overview");
              onClose();
            }}
          >
            <DashboardIcon name="overview" />
            <span>Overview</span>
          </a>

          <NavigationGroup
            title="My plans"
            icon="plan"
            defaultOpen
            actionLabel="Create plan"
            showAction={canCreatePlan}
            onAction={onCreatePlan}
          >
            {personalPlans.map((plan) => (
              <Link
                className={`dashboard-subnav-link${activeItem === plan.name ? " is-active" : ""}`}
                href={`/dashboard/plans/${plan.id}`}
                key={plan.id}
                onClick={() => {
                  onNavigate(plan.name);
                  onClose();
                }}
              >
                <span className="dashboard-nav-dot dashboard-nav-dot-plan" />
                <span className="dashboard-subnav-label">{plan.name}</span>
              </Link>
            ))}
          </NavigationGroup>

          <NavigationGroup
            title="Teams"
            icon="team"
            defaultOpen
            actionLabel="Create team"
            showAction={canCreateTeam}
            onAction={onCreateTeam}
          >
            {teams.map((team) => (
              <Link
                className={`dashboard-subnav-link${activeItem === team.name ? " is-active" : ""}`}
                href={`/dashboard/teams/${team.id}`}
                key={team.id}
                onClick={() => {
                  onNavigate(team.name);
                  onClose();
                }}
              >
                <span
                  className={`dashboard-team-mark dashboard-team-mark--${team.accent}`}
                >
                  {team.name.slice(0, 1)}
                </span>
                <span className="dashboard-subnav-label">{team.name}</span>
              </Link>
            ))}
          </NavigationGroup>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <Link
            className={`dashboard-nav-link${activeItem === "Profile" ? " is-active" : ""}`}
            href="/dashboard/profile"
            onClick={() => {
              onNavigate("Profile");
              onClose();
            }}
          >
            <DashboardIcon name="profile" />
            <span>Profile</span>
          </Link>
          <div className="dashboard-sidebar-footnote">
            Thoughtful planning, together.
          </div>
        </div>
      </aside>
    </>
  );
}

function NavigationGroup({
  title,
  icon,
  defaultOpen,
  actionLabel,
  showAction,
  onAction,
  children,
}: {
  title: string;
  icon: "plan" | "team";
  defaultOpen: boolean;
  actionLabel: string;
  showAction: boolean;
  onAction?: () => void;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <details
      className="dashboard-nav-group"
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
    >
      <summary>
        <DashboardIcon name={icon} />
        <span>{title}</span>
        <DashboardIcon name="chevron" className="dashboard-chevron" />
      </summary>
      <div className="dashboard-subnav">
        {children}
        {showAction && (
          <button
            className="dashboard-nav-group-action"
            type="button"
            onClick={onAction}
          >
            <DashboardIcon name="plus" />
            {actionLabel}
          </button>
        )}
      </div>
    </details>
  );
}
