"use client";

import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import ThemeToggle from "@/components/theme-toggle";
import { DashboardIcon } from "@/components/dashboard/dashboard-icon";
import type { DashboardUser } from "@/lib/dashboard-types";

interface DashboardHeaderProps {
  user: DashboardUser;
  title: string;
  createPlanLabel?: string;
  onCreatePlan?: () => void;
  breadcrumbParent?: { label: string; href: string };
  isNavigationOpen: boolean;
  onToggleNavigation: () => void;
}

export default function DashboardHeader({
  user,
  title,
  createPlanLabel = "Create personal plan",
  onCreatePlan,
  breadcrumbParent,
  isNavigationOpen,
  onToggleNavigation,
}: DashboardHeaderProps) {
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="dashboard-header">
      <div className="dashboard-header-left">
        <button
          className="dashboard-icon-button dashboard-menu-button"
          type="button"
          aria-label={isNavigationOpen ? "Close navigation" : "Open navigation"}
          aria-controls="dashboard-sidebar"
          aria-expanded={isNavigationOpen}
          onClick={onToggleNavigation}
        >
          <DashboardIcon name={isNavigationOpen ? "close" : "menu"} />
        </button>
        <nav className="dashboard-breadcrumb" aria-label="Breadcrumb">
          <Link className="dashboard-breadcrumb-link" href="/dashboard">
            Dashboard
          </Link>
          {breadcrumbParent && (
            <>
              <span className="dashboard-breadcrumb-separator">/</span>
              <Link
                className="dashboard-breadcrumb-link"
                href={breadcrumbParent.href}
              >
                {breadcrumbParent.label}
              </Link>
            </>
          )}
          <span className="dashboard-breadcrumb-separator">/</span>
          <h1>{title}</h1>
        </nav>
      </div>
      <div className="dashboard-header-actions">
        {onCreatePlan && (
          <button
            className="button button-primary dashboard-create-plan-button"
            type="button"
            aria-label={createPlanLabel}
            onClick={onCreatePlan}
          >
            <DashboardIcon name="plus" />
            <span>{createPlanLabel}</span>
          </button>
        )}
        <ThemeToggle />
        <div className="dashboard-profile-menu">
          <details>
            <summary aria-label="Open profile menu">
              <span className="dashboard-avatar">{initials}</span>
              <span className="dashboard-profile-name">{user.name}</span>
              <DashboardIcon name="chevron" className="dashboard-chevron" />
            </summary>
            <div className="dashboard-profile-dropdown">
              <div className="dashboard-profile-card">
                <span className="dashboard-avatar">{initials}</span>
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </span>
              </div>
              <Link href="/dashboard/profile">Profile</Link>
              <a href="#settings">Settings</a>
              <form action={signOut}>
                <button type="submit">Sign out</button>
              </form>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
