import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import DashboardApp from "@/components/dashboard/dashboard-app";
import { auth } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard-data";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardPageContent />
    </Suspense>
  );
}

async function DashboardPageContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    redirect("/auth/signin");
  }
  const dashboardData = await getDashboardData(session.user.id);
  return <DashboardApp key={session.user.id} data={dashboardData} />;
}
