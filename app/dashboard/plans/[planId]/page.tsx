import { Suspense } from "react";
import PlanDashboard from "@/components/dashboard/plan-dashboard";
import DashboardLoading from "@/app/dashboard/loading";
import { auth } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard-data";
import { getPlanDashboardData } from "@/lib/plan-dashboard-data";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

export default function PlanDashboardPage({
  params,
}: {
  params: Promise<{ planId: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <PlanDashboardContent params={params} />
    </Suspense>
  );
}

async function PlanDashboardContent({
  params,
}: {
  params: Promise<{ planId: string }>;
}) {
  const { planId } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    redirect("/auth/signin");
  }

  const [data, dashboardData] = await Promise.all([
    getPlanDashboardData(planId, session.user.id),
    getDashboardData(session.user.id),
  ]);
  if (!data) {
    notFound();
  }

  return (
    <PlanDashboard
      key={planId}
      data={data}
      dashboardData={dashboardData}
    />
  );
}
