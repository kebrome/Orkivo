"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  deletePlanAction,
  updatePlanAction,
} from "@/app/actions/plan-dashboard-actions";
import ConfirmationDialog from "@/components/dashboard/confirmation-dialog";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { DashboardIcon } from "@/components/dashboard/dashboard-icon";
import TaskList from "@/components/dashboard/plan-task-list";
import type { DashboardData } from "@/lib/dashboard-types";
import type {
  PlanDashboardData,
  PlanDashboardPlan,
  PlanDashboardStatus,
  PlanTask,
} from "@/lib/plan-dashboard-types";

const planStatusOptions: { value: PlanDashboardStatus; label: string }[] = [
  { value: "NOT_STARTED", label: "Not started" },
  { value: "ONGOING", label: "In progress" },
  { value: "DONE", label: "Completed" },
];

export default function PlanDashboard({
  data,
  dashboardData,
}: {
  data: PlanDashboardData;
  dashboardData: DashboardData;
}) {
  const router = useRouter();
  const plan = data.plan;
  const [activeItem, setActiveItem] = useState(plan.title);
  const [showPlanEditor, setShowPlanEditor] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  return (
    <>
      <DashboardShell
        user={dashboardData.user}
        plans={dashboardData.plans}
        teams={dashboardData.teams}
        activeItem={activeItem}
        breadcrumbParent={
          plan.type === "TEAM" && plan.teamId && plan.teamName
            ? {
                label: plan.teamName,
                href: `/dashboard/teams/${plan.teamId}`,
              }
            : undefined
        }
        onNavigate={setActiveItem}
        canCreatePlan={false}
        canCreateTeam={false}
      >
        <div className="dashboard-content plan-dashboard-content">
          <PlanHeader
            plan={plan}
            canEdit={data.canEdit}
            onEdit={() => setShowPlanEditor(true)}
            onDelete={() => setShowDeleteConfirmation(true)}
          />
          <PlanProgress tasks={plan.tasks} today={data.today} />
          <PlanStatistics tasks={plan.tasks} today={data.today} />
          <div className="plan-dashboard-grid">
            <TaskList
              planId={plan.id}
              tasks={plan.tasks}
              assignees={data.assignees}
              today={data.today}
              canEdit={data.canEdit}
            />
            <PlanDetails plan={plan} />
          </div>
        </div>
      </DashboardShell>
      {showPlanEditor && (
        <PlanEditDialog
          planId={plan.id}
          plan={plan}
          onClose={() => setShowPlanEditor(false)}
          onSaved={setActiveItem}
        />
      )}
      {showDeleteConfirmation && (
        <ConfirmationDialog
          title="Delete plan?"
          description="This permanently deletes the plan and all of its tasks."
          confirmLabel="Delete plan"
          onCancel={() => setShowDeleteConfirmation(false)}
          onConfirm={() => deletePlanAction({ planId: plan.id })}
          onConfirmed={() => router.push("/dashboard")}
        />
      )}
    </>
  );
}

export function PlanHeader({
  plan,
  canEdit,
  onEdit,
  onDelete,
}: {
  plan: PlanDashboardPlan;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <section className="plan-dashboard-header" aria-labelledby="plan-title">
      <div className="plan-dashboard-heading-copy">
        <span className="dashboard-eyebrow">PLAN WORKSPACE</span>
        <h2 id="plan-title">{plan.title}</h2>
        <p>{plan.description}</p>
        <div className="plan-dashboard-meta">
          <span className="plan-type-badge">
            <DashboardIcon name={plan.type === "TEAM" ? "team" : "personal"} />
            {plan.type === "TEAM" ? "Team plan" : "Personal plan"}
          </span>
          <PlanStatusBadge status={plan.status} />
          <span className="plan-deadline-meta">
            <DashboardIcon name="clock" />
            Due {formatPlanDate(plan.deadline)}
          </span>
        </div>
      </div>
      {canEdit && (
        <div className="plan-header-actions">
          <button
            className="button button-secondary plan-edit-button"
            type="button"
            onClick={onEdit}
          >
            Edit plan
          </button>
          <details
            className="plan-actions-menu"
            open={menuOpen}
            onToggle={(event) => setMenuOpen(event.currentTarget.open)}
          >
            <summary aria-label="More plan actions">
              <DashboardIcon name="more" />
            </summary>
            <div className="plan-actions-dropdown">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete();
                }}
              >
                <DashboardIcon name="trash" />
                Delete plan
              </button>
            </div>
          </details>
        </div>
      )}
    </section>
  );
}

export function PlanProgress({
  tasks,
  today,
}: {
  tasks: PlanTask[];
  today: string;
}) {
  const completed = tasks.filter((task) => task.status === "DONE").length;
  const remaining = tasks.length - completed;
  const overdue = countOverdueTasks(tasks, today);
  const percentage =
    tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  return (
    <section
      className="dashboard-panel plan-progress-panel"
      aria-labelledby="plan-progress-heading"
    >
      <div className="plan-progress-top">
        <div>
          <span className="dashboard-eyebrow">PROGRESS OVERVIEW</span>
          <h2 id="plan-progress-heading">Plan progress</h2>
        </div>
        <strong className="plan-progress-percentage">{percentage}%</strong>
      </div>
      <div
        className="plan-progress-track"
        role="progressbar"
        aria-label="Overall plan completion"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <span style={{ width: `${percentage}%` }} />
      </div>
      <div className="plan-progress-summary">
        <span>
          <strong>{completed}</strong> of {tasks.length} tasks completed
        </span>
        <span>{remaining} remaining</span>
        <span className={overdue > 0 ? "plan-overdue-text" : undefined}>
          {overdue} overdue
        </span>
      </div>
    </section>
  );
}

export function PlanStatistics({
  tasks,
  today,
}: {
  tasks: PlanTask[];
  today: string;
}) {
  const statistics = [
    { label: "Total tasks", value: tasks.length, tone: "neutral" },
    {
      label: "Completed",
      value: tasks.filter((task) => task.status === "DONE").length,
      tone: "done",
    },
    {
      label: "Not started",
      value: tasks.filter((task) => task.status === "NOT_STARTED").length,
      tone: "not-started",
    },
    {
      label: "Overdue",
      value: countOverdueTasks(tasks, today),
      tone: "overdue",
    },
  ];

  return (
    <section className="plan-task-statistics" aria-label="Task statistics">
      {statistics.map((statistic) => (
        <article className="plan-task-stat" key={statistic.label}>
          <span
            className={`plan-task-stat-marker plan-task-stat-marker--${statistic.tone}`}
            aria-hidden="true"
          />
          <div>
            <strong>{statistic.value}</strong>
            <span>{statistic.label}</span>
          </div>
        </article>
      ))}
    </section>
  );
}

export function PlanDetails({ plan }: { plan: PlanDashboardPlan }) {
  return (
    <section
      className="dashboard-panel plan-details-panel"
      aria-labelledby="plan-details-heading"
    >
      <div className="dashboard-panel-heading">
        <div>
          <h2 id="plan-details-heading">Plan details</h2>
          <p>Key information for this plan.</p>
        </div>
      </div>
      <div className="plan-details-body">
        <p className="plan-details-description">{plan.description}</p>
        <PlanDetail label="Type" value={plan.type === "TEAM" ? "Team" : "Personal"} />
        {plan.type === "TEAM" && plan.teamName && (
          <PlanDetail label="Team" value={plan.teamName} />
        )}
        {plan.type === "PERSONAL" && plan.ownerName && (
          <PlanDetail label="Owner" value={plan.ownerName} />
        )}
        <PlanDetail label="Updated" value={formatPlanDate(plan.updatedAt)} />
        <PlanDetail label="Deadline" value={formatPlanDate(plan.deadline)} />
      </div>
    </section>
  );
}

function PlanDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="plan-detail-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function PlanStatusBadge({ status }: { status: PlanDashboardStatus }) {
  const label = {
    NOT_STARTED: "Not started",
    ONGOING: "Ongoing",
    DONE: "Done",
  }[status];
  const styleStatus = {
    NOT_STARTED: "planned",
    ONGOING: "in_progress",
    DONE: "completed",
  }[status];

  return (
    <span className={`plan-status-badge plan-status-badge--${styleStatus}`}>
      {label}
    </span>
  );
}

function PlanEditDialog({
  planId,
  plan,
  onClose,
  onSaved,
}: {
  planId: string;
  plan: PlanDashboardPlan;
  onClose: () => void;
  onSaved: (title: string) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    dialogRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = formData.get("title");
    const description = formData.get("description");
    const deadline = formData.get("deadline");
    const status = formData.get("status");

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof deadline !== "string" ||
      title.trim().length === 0 ||
      !isPlanDashboardStatus(status)
    ) {
      setError("Enter a plan title, deadline, and valid status.");
      return;
    }

    setIsPending(true);
    setError("");
    try {
      const result = await updatePlanAction({
        planId,
        title: title.trim(),
        description: description.trim(),
        deadline,
        status,
      });
      if (result.success) {
        onSaved(title.trim());
        onClose();
      } else {
        setError(result.message);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div
      className="dashboard-modal-backdrop"
      onMouseDown={(event) => {
        if (!isPending && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="dashboard-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-edit-heading"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="dashboard-modal-heading">
          <div>
            <span className="dashboard-modal-icon">
              <DashboardIcon name="plan" />
            </span>
            <h2 id="plan-edit-heading">Edit plan</h2>
            <p>Update the plan details.</p>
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
        <form className="dashboard-modal-form" onSubmit={handleSubmit}>
          <label className="dashboard-form-field">
            <span>Plan title</span>
            <input
              name="title"
              type="text"
              defaultValue={plan.title}
              maxLength={100}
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
              defaultValue={plan.description}
              rows={3}
              maxLength={500}
            />
          </label>
          <label className="dashboard-form-field">
            <span>Deadline</span>
            <input
              name="deadline"
              type="date"
              defaultValue={plan.deadline}
              required
            />
          </label>
          <label className="dashboard-form-field">
            <span>Plan status</span>
            <select name="status" defaultValue={plan.status}>
              {planStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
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
              {isPending ? "Saving..." : "Save changes"}
            </button>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

function isPlanDashboardStatus(
  value: FormDataEntryValue | null,
): value is PlanDashboardStatus {
  return (
    typeof value === "string" &&
    planStatusOptions.some((option) => option.value === value)
  );
}

export function countOverdueTasks(tasks: PlanTask[], today: string) {
  return tasks.filter(
    (task) =>
      task.deadline !== null &&
      task.deadline < today &&
      task.status !== "DONE",
  ).length;
}

function formatPlanDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}
