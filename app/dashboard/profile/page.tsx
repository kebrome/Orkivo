import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import ProfileDashboard from "@/components/dashboard/profile-dashboard";
import { auth } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard-data";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

export default function ProfilePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProfilePageContent />
    </Suspense>
  );
}

async function ProfilePageContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    redirect("/auth/signin");
  }

  const [user, dashboardData] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    getDashboardData(session.user.id),
  ]);
  if (!user) {
    notFound();
  }

  return (
    <ProfileDashboard
      profile={{
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      }}
      dashboardData={dashboardData}
    />
  );
}
