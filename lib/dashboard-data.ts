import type { DashboardData } from "@/lib/dashboard-types";
import { prisma } from "./prisma";

export const getDashboardData = async (
  userId: string,
): Promise<DashboardData> => {
  const [user, teamMemberships] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
    }),
    prisma.teamMembership.findMany({
      where: { userId },
      select: { teamId: true },
    }),
  ]);
  const teamIds = teamMemberships.map((membership) => membership.teamId);
  const teamIdSet = new Set(teamIds);

  if (!user) {
    throw new Error("Unable to load dashboard data for a missing user.");
  }

  const [teams, plans] = await Promise.all([
    prisma.team.findMany({
      where: { id: { in: teamIds } },
    }),
    prisma.plan.findMany({
      where: {
        OR: [{ userId }, { teamId: { in: teamIds } }],
      },
      orderBy: { updatedAt: "desc" },
      include: {
        team: { select: { name: true } },
        task: { select: { completed: true } },
      },
    }),
  ]);

  const isTeamPlan = (plan: (typeof plans)[number]) =>
    plan.teamId !== null && teamIdSet.has(plan.teamId);
  const teamPlanCount = plans.filter(isTeamPlan).length;

  return {
    user: {
      name: user.name,
      email: user.email,
    },
    statistics: {
      totalPlans: plans.length,
      personalPlans: plans.length - teamPlanCount,
      teamPlans: teamPlanCount,
      activeTeams: teamMemberships.length,
    },
    teams: teams.map((team) => ({
      id: team.id,
      name: team.name,
      accent: "sage",
      description: team.description,
    })),
    plans: plans.map((plan) => {
      const teamPlan = isTeamPlan(plan);

      return {
        id: plan.id,
        name: plan.title,
        type: teamPlan ? "team" : "personal",
        description: plan.description,
        deadline: plan.deadline.toISOString(),
        ...(teamPlan && plan.team ? { teamName: plan.team.name } : {}),
        completedTasks: plan.task.filter((task) => task.completed).length,
        totalTasks: plan.task.length,
        updatedAt: plan.updatedAt.toISOString(),
      };
    }),
  };
};
