import { DashboardIcon } from "@/components/dashboard/dashboard-icon";

export default function DashboardLoading() {
  return (
    <div className="dashboard-content" aria-busy="true">
      <section className="dashboard-panel dashboard-empty-state" role="status">
        <span className="dashboard-empty-icon">
          <DashboardIcon name="plan" />
        </span>
        <h3>Loading your dashboard</h3>
        <p>Preparing your plans and teams.</p>
      </section>
    </div>
  );
}
