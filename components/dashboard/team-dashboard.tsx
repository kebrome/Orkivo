"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  addUserToTeamAction,
  createTeamPlanAction,
} from "@/app/actions/actions";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { DashboardIcon } from "@/components/dashboard/dashboard-icon";
import type {
  AddUserToTeamActionState,
  CreateTeamPlanActionState,
  TeamDashboardData,
  TeamMember,
  TeamMemberRole,
  TeamPlan,
  TeamPlanStatus,
  TeamStatistics as TeamStatisticsData,
  TeamWorkspace,
} from "@/lib/team-dashboard-types";
import type { DashboardData } from "@/lib/dashboard-types";

const initialTeamPlanState: CreateTeamPlanActionState = {
  success: false,
  message: "",
};

const initialAddMemberState: AddUserToTeamActionState = {
  success: false,
  message: "",
};

export default function TeamDashboard({
  data,
  dashboardData,
}: {
  data: TeamDashboardData;
  dashboardData: DashboardData;
}) {
  const [activeItem, setActiveItem] = useState(data.team.name);
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [showAddMemberDialog, setShowAddMemberDialog] = useState(false);
  const canCreatePlans = data.currentUserRole !== "VIEWER";

  function openPlanDialog() {
    setShowPlanDialog(true);
  }

  return (
    <>
      <DashboardShell
        user={dashboardData.user}
        plans={dashboardData.plans}
        teams={dashboardData.teams}
        activeItem={activeItem}
        onNavigate={setActiveItem}
        onCreatePlan={canCreatePlans ? openPlanDialog : undefined}
        canCreatePlan={canCreatePlans}
        canCreateTeam={false}
        createPlanLabel="Create plan"
      >
        <div className="dashboard-content team-dashboard-content">
          <TeamHeader
            team={data.team}
            currentUserRole={data.currentUserRole}
            onCreatePlan={openPlanDialog}
          />
          <TeamStatistics statistics={data.statistics} />
          <div className="team-workspace-grid">
            <TeamPlans
              plans={data.plans}
              canCreatePlans={canCreatePlans}
              onCreatePlan={openPlanDialog}
            />
            <TeamMembers
              members={data.members}
              currentUserRole={data.currentUserRole}
              onAddMember={() => setShowAddMemberDialog(true)}
            />
          </div>
        </div>
      </DashboardShell>
      {showPlanDialog && (
        <TeamCreatePlanDialog
          teamId={data.team.id}
          teamName={data.team.name}
          onClose={() => setShowPlanDialog(false)}
        />
      )}
      {showAddMemberDialog && (
        <AddTeamMemberDialog
          teamId={data.team.id}
          teamName={data.team.name}
          onClose={() => setShowAddMemberDialog(false)}
        />
      )}
    </>
  );
}

export function TeamHeader({
  team,
  currentUserRole,
  onCreatePlan,
}: {
  team: TeamWorkspace;
  currentUserRole: TeamMemberRole;
  onCreatePlan: () => void;
}) {
  const canCreatePlans = currentUserRole !== "VIEWER";

  return (
    <section className="team-workspace-header" aria-labelledby="team-name">
      <div className="team-identity">
        <div className="team-avatar" aria-hidden="true">
          {getInitials(team.name)}
        </div>
        <div className="team-identity-copy">
          <span className="dashboard-eyebrow">TEAM WORKSPACE</span>
          <h2 id="team-name">{team.name}</h2>
          <p>{team.description}</p>
          <div className="team-meta">
            <span>
              <DashboardIcon name="team" />
              {team.memberCount} members
            </span>
            <span className={`team-role-badge team-role-badge--${currentUserRole.toLowerCase()}`}>
              Viewing as {formatRole(currentUserRole)}
            </span>
          </div>
        </div>
      </div>
      <div className="team-header-actions">
        {currentUserRole === "ADMIN" && <TeamActionsDropdown />}
        {canCreatePlans && (
          <button
            className="button button-primary team-create-plan-button"
            type="button"
            onClick={onCreatePlan}
          >
            <DashboardIcon name="plus" />
            Create plan
          </button>
        )}
      </div>
    </section>
  );
}

function TeamActionsDropdown() {
  return (
    <details className="team-actions-menu">
      <summary aria-label="Team actions">
        <DashboardIcon name="more" />
      </summary>
      <div className="team-actions-dropdown">
        <button type="button" disabled>
          <DashboardIcon name="settings" />
          Team settings
        </button>
        <button className="team-delete-action" type="button" disabled>
          <DashboardIcon name="trash" />
          Delete team
        </button>
      </div>
    </details>
  );
}

export function TeamStatistics({
  statistics,
}: {
  statistics: TeamStatisticsData;
}) {
  const cards = [
    {
      label: "Total team plans",
      value: statistics.totalTeamPlans,
      detail: "Across this team",
      icon: "plan" as const,
    },
    {
      label: "Active plans",
      value: statistics.activePlans,
      detail: "Currently in progress",
      icon: "clock" as const,
    },
    {
      label: "Completed tasks",
      value: statistics.completedTasks,
      detail: "Across all team plans",
      icon: "check" as const,
    },
    {
      label: "Team members",
      value: statistics.teamMembers,
      detail: "People in this workspace",
      icon: "team" as const,
    },
  ];

  return (
    <section className="team-stat-grid" aria-label="Team overview statistics">
      {cards.map((card) => (
        <article className="dashboard-stat-card team-stat-card" key={card.label}>
          <div className="dashboard-stat-top">
            <span>{card.label}</span>
            <span className="dashboard-stat-icon">
              <DashboardIcon name={card.icon} />
            </span>
          </div>
          <div className="dashboard-stat-value">{card.value}</div>
          <div className="dashboard-stat-detail">{card.detail}</div>
        </article>
      ))}
    </section>
  );
}

export function TeamPlans({
  plans,
  canCreatePlans,
  onCreatePlan,
}: {
  plans: TeamPlan[];
  canCreatePlans: boolean;
  onCreatePlan: () => void;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TeamPlanStatus | "ALL">("ALL");
  const filteredPlans = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return plans.filter((plan) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        `${plan.title} ${plan.description}`.toLowerCase().includes(normalizedSearch);
      const matchesStatus = status === "ALL" || plan.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [plans, search, status]);

  return (
    <section className="dashboard-panel team-plans-panel" aria-labelledby="team-plans-heading">
      <div className="team-section-heading">
        <div>
          <h2 id="team-plans-heading">Team plans</h2>
          <p>Shared plans and progress for this workspace.</p>
        </div>
        {canCreatePlans && (
          <button
            className="button button-secondary team-small-create-button"
            type="button"
            onClick={onCreatePlan}
          >
            <DashboardIcon name="plus" />
            New plan
          </button>
        )}
      </div>
      <div className="team-plan-toolbar">
        <label className="team-plan-search">
          <DashboardIcon name="search" />
          <input
            aria-label="Search team plans"
            type="search"
            placeholder="Search plans"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className="team-plan-filter">
          <span className="team-visually-hidden">Filter plans by status</span>
          <select
            aria-label="Filter plans by status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as TeamPlanStatus | "ALL")
            }
          >
            <option value="ALL">All statuses</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="PLANNED">Planned</option>
          </select>
          <DashboardIcon name="chevron" />
        </label>
      </div>
      {filteredPlans.length > 0 ? (
        <div className="team-plan-grid">
          {filteredPlans.map((plan) => (
            <TeamPlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      ) : (
        <div className="team-empty-state">
          <span className="dashboard-empty-icon">
            <DashboardIcon name="plan" />
          </span>
          <h3>{plans.length === 0 ? "No team plans yet" : "No plans match your filters"}</h3>
          <p>
            {plans.length === 0
              ? "Create a shared plan to give your team’s next idea some structure."
              : "Try another search or status to find a plan."}
          </p>
          {plans.length === 0 && canCreatePlans ? (
            <button
              className="button button-primary team-empty-create-button"
              type="button"
              onClick={onCreatePlan}
            >
              <DashboardIcon name="plus" />
              Create a team plan
            </button>
          ) : plans.length > 0 ? (
            <button
              className="dashboard-text-link team-clear-filters"
              type="button"
              onClick={() => {
                setSearch("");
                setStatus("ALL");
              }}
            >
              Clear filters
            </button>
          ) : null}
        </div>
      )}
    </section>
  );
}

export function TeamPlanCard({ plan }: { plan: TeamPlan }) {
  const progress =
    plan.totalTasks === 0
      ? 0
      : Math.round((plan.completedTasks / plan.totalTasks) * 100);

  return (
    <Link
      className="team-plan-card"
      href={`/dashboard/plans/${plan.id}`}
      aria-label={`Open ${plan.title}`}
    >
      <div className="team-plan-card-top">
        <span className="team-plan-type">
          <DashboardIcon name="team" />
          Team plan
        </span>
        <span className={`team-plan-status team-plan-status--${plan.status.toLowerCase()}`}>
          {formatStatus(plan.status)}
        </span>
      </div>
      <h3>{plan.title}</h3>
      <p className="team-plan-description">{plan.description}</p>
      <div className="team-plan-progress-heading">
        <span>Progress</span>
        <span>{progress}%</span>
      </div>
      <div
        className="team-plan-progress-track"
        role="progressbar"
        aria-label={`${plan.title} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="team-plan-card-footer">
        <span>
          <DashboardIcon name="plan" />
          {plan.completedTasks}/{plan.totalTasks} tasks
        </span>
        <span>
          <DashboardIcon name="clock" />
          Due {formatPlanDate(plan.deadline)}
        </span>
      </div>
    </Link>
  );
}

export function TeamMembers({
  members,
  currentUserRole,
  onAddMember,
}: {
  members: TeamMember[];
  currentUserRole: TeamMemberRole;
  onAddMember: () => void;
}) {
  return (
    <section className="dashboard-panel team-members-panel" aria-labelledby="team-members-heading">
      <div className="team-section-heading">
        <div>
          <h2 id="team-members-heading">Team members</h2>
          <p>{members.length} people in this workspace.</p>
        </div>
        <div className="team-members-heading-actions">
          {currentUserRole === "ADMIN" && (
            <button
              className="button button-secondary team-small-create-button"
              type="button"
              onClick={onAddMember}
            >
              <DashboardIcon name="plus" />
              Add member
            </button>
          )}
          <span className="team-members-count">{members.length}</span>
        </div>
      </div>
      <div className="team-members-list">
        {members.map((member) => (
          <TeamMemberRow
            key={member.id}
            member={member}
            canManageMembers={currentUserRole === "ADMIN"}
          />
        ))}
      </div>
      {currentUserRole === "VIEWER" && (
        <p className="team-read-only-note">You have read-only access to this team.</p>
      )}
    </section>
  );
}

export function TeamMemberRow({
  member,
  canManageMembers,
}: {
  member: TeamMember;
  canManageMembers: boolean;
}) {
  return (
    <article className="team-member-row">
      <span className={`team-member-avatar team-member-avatar--${member.role.toLowerCase()}`}>
        {getInitials(member.name)}
      </span>
      <div className="team-member-details">
        <strong>{member.name}</strong>
        <span>{member.email}</span>
      </div>
      <span className={`team-role-badge team-role-badge--${member.role.toLowerCase()}`}>
        {formatRole(member.role)}
      </span>
      {canManageMembers && (
        <details className="team-member-actions">
          <summary aria-label={`Options for ${member.name}`}>
            <DashboardIcon name="more" />
          </summary>
          <div className="team-member-dropdown">
            <button type="button" disabled>
              Change role
            </button>
            <button type="button" disabled>
              Remove member
            </button>
          </div>
        </details>
      )}
    </article>
  );
}

function TeamCreatePlanDialog({
  teamId,
  teamName,
  onClose,
}: {
  teamId: string;
  teamName: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const successHandledRef = useRef(false);
  const [state, formAction, isPending] = useActionState(
    createTeamPlanAction,
    initialTeamPlanState,
  );

  useEffect(() => {
    dialogRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  useEffect(() => {
    if (state.success && !successHandledRef.current) {
      successHandledRef.current = true;
      onClose();
    }
  }, [onClose, state]);

  return (
    <div
      className="dashboard-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) onClose();
      }}
    >
      <div
        className="dashboard-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-create-plan-heading"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="dashboard-modal-heading">
          <div>
            <span className="dashboard-modal-icon">
              <DashboardIcon name="team" />
            </span>
            <h2 id="team-create-plan-heading">Create a team plan</h2>
            <p>Start a shared plan for your team.</p>
          </div>
          <button
            className="dashboard-icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={isPending}
          >
            <DashboardIcon name="close" />
          </button>
        </div>
        <form className="dashboard-modal-form" action={formAction}>
          <input type="hidden" name="teamId" value={teamId} />
          <label className="dashboard-form-field">
            <span>Team</span>
            <input value={teamName} readOnly aria-readonly="true" />
          </label>
          <label className="dashboard-form-field">
            <span>Plan title</span>
            <input
              name="name"
              type="text"
              placeholder="e.g. Website refresh"
              minLength={4}
              maxLength={15}
              required
              autoFocus
            />
          </label>
          <label className="dashboard-form-field">
            <span>
              Description <small>Optional</small>
            </span>
            <textarea
              name="description"
              placeholder="What will your team work on?"
              rows={3}
              maxLength={500}
            />
          </label>
          <label className="dashboard-form-field">
            <span>Deadline</span>
            <input name="deadline" type="date" required />
          </label>
          {!state.success && state.message && (
            <p className="form-error" role="alert">
              {state.message}
            </p>
          )}
          <div className="dashboard-modal-actions">
            <button
              className="button button-secondary"
              type="button"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={isPending}
            >
              {isPending ? "Creating..." : "Create plan"}
              <DashboardIcon name="arrow" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddTeamMemberDialog({
  teamId,
  teamName,
  onClose,
}: {
  teamId: string;
  teamName: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const successHandledRef = useRef(false);
  const [state, formAction, isPending] = useActionState(
    addUserToTeamAction,
    initialAddMemberState,
  );

  useEffect(() => {
    dialogRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  useEffect(() => {
    if (state.success && !successHandledRef.current) {
      successHandledRef.current = true;
      onClose();
    }
  }, [onClose, state]);

  return (
    <div
      className="dashboard-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) onClose();
      }}
    >
      <div
        className="dashboard-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-add-member-heading"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="dashboard-modal-heading">
          <div>
            <span className="dashboard-modal-icon">
              <DashboardIcon name="team" />
            </span>
            <h2 id="team-add-member-heading">Add a team member</h2>
            <p>Add an existing account to {teamName} and assign a role.</p>
          </div>
          <button
            className="dashboard-icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={isPending}
          >
            <DashboardIcon name="close" />
          </button>
        </div>
        <form className="dashboard-modal-form" action={formAction}>
          <input type="hidden" name="teamId" value={teamId} />
          <label className="dashboard-form-field">
            <span>Team</span>
            <input value={teamName} readOnly aria-readonly="true" />
          </label>
          <label className="dashboard-form-field">
            <span>Email address</span>
            <input
              name="email"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              required
              autoFocus
            />
          </label>
          <label className="dashboard-form-field">
            <span>Team role</span>
            <select name="role" defaultValue="" required>
              <option value="" disabled>
                Choose a role
              </option>
              <option value="ADMIN">Admin</option>
              <option value="CONTRIBUTER">Contributer</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </label>
          {!state.success && state.message && (
            <p className="form-error" role="alert">
              {state.message}
            </p>
          )}
          <div className="dashboard-modal-actions">
            <button
              className="button button-secondary"
              type="button"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={isPending}
            >
              {isPending ? "Adding..." : "Add member"}
              <DashboardIcon name="arrow" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatRole(role: TeamMemberRole) {
  return role.charAt(0) + role.slice(1).toLowerCase();
}

function formatStatus(status: TeamPlanStatus) {
  if (status === "IN_PROGRESS") return "In progress";
  if (status === "COMPLETED") return "Completed";
  return "Planned";
}

function formatPlanDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}
