import "server-only";
import { prisma } from "@/lib/prisma";
import type {
  TeamDashboardData,
  TeamPlanStatus,
} from "@/lib/team-dashboard-types";

export async function getTeamDashboardData(
  teamId: string,
  userId: string,
): Promise<TeamDashboardData | null> {
  const team = await prisma.team.findFirst({
    where: {
      id: teamId,
      members: {
        some: { userId },
      },
    },
    select: {
      id: true,
      name: true,
      description: true,
      members: {
        select: {
          id: true,
          userId: true,
          role: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
      plans: {
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          deadline: true,
          status: true,
          updatedAt: true,
          task: {
            select: {
              completed: true,
            },
          },
        },
      },
    },
  });

  if (!team) {
    return null;
  }

  const currentMembership = team.members.find(
    (membership) => membership.userId === userId,
  );
  if (!currentMembership) {
    return null;
  }

  const plans = team.plans.map((plan) => {
    const status: TeamPlanStatus =
      plan.status === "DONE"
        ? "COMPLETED"
        : plan.status === "ONGOING"
          ? "IN_PROGRESS"
          : "PLANNED";
    const completedTasks = plan.task.filter((task) => task.completed).length;

    return {
      id: plan.id,
      title: plan.title,
      description: plan.description,
      deadline: plan.deadline.toISOString(),
      updatedAt: plan.updatedAt.toISOString(),
      completedTasks,
      totalTasks: plan.task.length,
      status,
      type: "TEAM" as const,
    };
  });

  return {
    team: {
      id: team.id,
      name: team.name,
      description: team.description,
      memberCount: team.members.length,
    },
    members: team.members.map((membership) => ({
      id: membership.id,
      name: membership.user?.name ?? "Unavailable member",
      email: membership.user?.email ?? "Email unavailable",
      role: membership.role,
    })),
    plans,
    statistics: {
      totalTeamPlans: plans.length,
      activePlans: plans.filter((plan) => plan.status === "IN_PROGRESS").length,
      completedTasks: plans.reduce(
        (total, plan) => total + plan.completedTasks,
        0,
      ),
      teamMembers: team.members.length,
    },
    currentUserRole: currentMembership.role,
  };
}
