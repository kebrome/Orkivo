import Link from "next/link";
import { DashboardIcon } from "@/components/dashboard/dashboard-icon";
import type {
  DashboardPlan,
  DashboardStatistics,
  DashboardUser,
} from "@/lib/dashboard-types";

interface DashboardOverviewProps {
  user: DashboardUser;
  statistics: DashboardStatistics;
  plans: DashboardPlan[];
}

export default function DashboardOverview({
  user,
  statistics,
  plans,
}: DashboardOverviewProps) {
  return (
    <div className="dashboard-content">
      <section className="dashboard-welcome" aria-labelledby="welcome-heading">
        <div>
          <span className="dashboard-eyebrow">YOUR WORKSPACE</span>
          <h2 id="welcome-heading">Good morning, {user.name.split(" ")[0]}</h2>
          <p>Make space for what matters. Here’s what’s happening with your plans.</p>
        </div>
        <div className="dashboard-welcome-mark" aria-hidden="true">
          <DashboardIcon name="plan" />
        </div>
      </section>

      <section className="dashboard-stat-grid" aria-label="Plan statistics">
        <OverviewStatCard
          title="Total plans"
          value={statistics.totalPlans}
          detail="Across your workspace"
          icon="plan"
        />
        <OverviewStatCard
          title="Personal plans"
          value={statistics.personalPlans}
          detail="Just for you"
          icon="personal"
        />
        <OverviewStatCard
          title="Team plans"
          value={statistics.teamPlans}
          detail="Shared with your teams"
          icon="team"
        />
        <OverviewStatCard
          title="Active teams"
          value={statistics.activeTeams}
          detail="Working together"
          icon="team"
        />
      </section>

      <div className="dashboard-section-grid">
        <DueSoonPlans plans={plans} />
        <RecentPlans plans={plans} />
      </div>
    </div>
  );
}

export function OverviewStatCard({
  title,
  value,
  detail,
  icon,
}: {
  title: string;
  value: number;
  detail: string;
  icon: "plan" | "personal" | "team";
}) {
  return (
    <article className="dashboard-stat-card">
      <div className="dashboard-stat-top">
        <span>{title}</span>
        <span className="dashboard-stat-icon">
          <DashboardIcon name={icon} />
        </span>
      </div>
      <div className="dashboard-stat-value">{value}</div>
      <div className="dashboard-stat-detail">{detail}</div>
    </article>
  );
}

export function DueSoonPlans({ plans }: { plans: DashboardPlan[] }) {
  const duePlans = plans
    .filter(
      (plan): plan is DashboardPlan & { deadline: string } =>
        plan.deadline !== undefined,
    )
    .sort((left, right) => left.deadline.localeCompare(right.deadline))
    .slice(0, 3);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="dashboard-panel" aria-labelledby="due-soon-heading">
      <div className="dashboard-panel-heading">
        <div>
          <h2 id="due-soon-heading">Due soon</h2>
          <p>Plans with the nearest deadlines.</p>
        </div>
        <a className="dashboard-text-link" href="#recent-plans">
          All plans <DashboardIcon name="arrow" />
        </a>
      </div>
      {duePlans.length > 0 ? (
        <div className="dashboard-due-list">
          {duePlans.map((plan) => {
            const deadline = plan.deadline;
            const isOverdue = deadline.slice(0, 10) < today;

            return (
              <Link
                className="dashboard-due-row"
                href={`/dashboard/plans/${plan.id}`}
                aria-label={`Open plan: ${plan.name}`}
                key={plan.id}
              >
                <span
                  className={`dashboard-plan-icon dashboard-plan-icon--${plan.type}`}
                >
                  <DashboardIcon name={plan.type === "team" ? "team" : "plan"} />
                </span>
                <div className="dashboard-plan-info">
                  <h3>{plan.name}</h3>
                  <span>
                    {plan.type === "team" ? plan.teamName ?? "Team plan" : "Personal"}
                  </span>
                </div>
                <span
                  className={`dashboard-due-date${isOverdue ? " dashboard-due-date--overdue" : ""}`}
                >
                  {isOverdue ? "Overdue · " : ""}
                  {formatPlanDate(deadline)}
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="dashboard-empty-state">
          <span className="dashboard-empty-icon">
            <DashboardIcon name="plan" />
          </span>
          <h3>No deadlines yet</h3>
          <p>Plans with a deadline will appear here.</p>
        </div>
      )}
    </section>
  );
}

export function RecentPlans({ plans }: { plans: DashboardPlan[] }) {
  const recentPlans = [...plans]
    .sort(
      (left, right) =>
        new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
    )
    .slice(0, 4);

  return (
    <section
      className="dashboard-panel dashboard-recent-panel"
      id="recent-plans"
      aria-labelledby="recent-plans-heading"
    >
      <div className="dashboard-panel-heading">
        <div>
          <h2 id="recent-plans-heading">Recently updated</h2>
          <p>Plans you’ve worked on most recently.</p>
        </div>
        <a className="dashboard-text-link" href="#recent-plans">
          All plans <DashboardIcon name="arrow" />
        </a>
      </div>
      {recentPlans.length > 0 ? (
        <div className="dashboard-recent-list">
          {recentPlans.map((plan) => {
            const progress =
              plan.totalTasks === 0
                ? 0
                : Math.round((plan.completedTasks / plan.totalTasks) * 100);

            return (
              <Link
                className="dashboard-plan-row"
                href={`/dashboard/plans/${plan.id}`}
                aria-label={`Open plan: ${plan.name}`}
                key={plan.id}
              >
                <span
                  className={`dashboard-plan-icon dashboard-plan-icon--${plan.type}`}
                >
                  <DashboardIcon name={plan.type === "team" ? "team" : "plan"} />
                </span>
                <div className="dashboard-plan-info">
                  <h3>{plan.name}</h3>
                  <span>
                    {plan.type === "team" ? plan.teamName ?? "Team plan" : "Personal"}
                    <span className="dashboard-inline-separator">·</span>
                    {formatPlanDate(plan.updatedAt)}
                  </span>
                </div>
                <div className="dashboard-plan-progress">
                  <div className="dashboard-progress-label">
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div
                    className="dashboard-progress-track"
                    role="progressbar"
                    aria-label={`${plan.name} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                  >
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <span className="dashboard-plan-task-count">
                  {plan.completedTasks}/{plan.totalTasks} tasks
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="dashboard-empty-state dashboard-plans-empty">
          <span className="dashboard-empty-icon">
            <DashboardIcon name="plan" />
          </span>
          <h3>No plans yet</h3>
          <p>Create a plan to see it here.</p>
        </div>
      )}
    </section>
  );
}

function formatPlanDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}
