import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { auth } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard-data";
import { getTeamDashboardData } from "@/lib/team-dashboard-data";
import TeamDashboard from "@/components/dashboard/team-dashboard";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

export default function TeamDashboardPage(
  props: { params: Promise<{ teamId: string }> },
) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <TeamDashboardContent params={props.params} />
    </Suspense>
  );
}

async function TeamDashboardContent(
  props: { params: Promise<{ teamId: string }> },
) {
  const { teamId } = await props.params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    redirect("/auth/signin");
  }

  const [teamData, dashboardData] = await Promise.all([
    getTeamDashboardData(teamId, session.user.id),
    getDashboardData(session.user.id),
  ]);
  if (!teamData) {
    notFound();
  }

  return <TeamDashboard data={teamData} dashboardData={dashboardData} />;
}
