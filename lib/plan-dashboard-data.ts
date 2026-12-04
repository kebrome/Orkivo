import "server-only";
import { prisma } from "@/lib/prisma";
import type {
  PlanDashboardData,
  PlanDashboardStatus,
  PlanTaskAssignee,
  PlanTask,
} from "@/lib/plan-dashboard-types";

export async function getPlanDashboardData(
  planId: string,
  userId: string,
): Promise<PlanDashboardData | null> {
  const memberships = await prisma.teamMembership.findMany({
    where: { userId },
    select: { teamId: true, role: true },
  });
  const teamIds = memberships.map((membership) => membership.teamId);

  const plan = await prisma.plan.findFirst({
    where: {
      id: planId,
      OR: [{ userId, teamId: null }, { teamId: { in: teamIds } }],
    },
    select: {
      id: true,
      title: true,
      description: true,
      deadline: true,
      status: true,
      updatedAt: true,
      userId: true,
      teamId: true,
      user: { select: { id: true, name: true, email: true } },
      team: {
        select: {
          name: true,
          members: {
            select: {
              user: { select: { id: true, name: true, email: true } },
            },
          },
        },
      },
      task: {
        orderBy: { deadline: "asc" },
        select: {
          id: true,
          title: true,
          description: true,
          deadline: true,
          completed: true,
          assignedTo: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });

  if (!plan) {
    return null;
  }

  const membership = plan.teamId
    ? memberships.find((item) => item.teamId === plan.teamId)
    : undefined;
  const status: PlanDashboardStatus = plan.status;
  const assignees: PlanTaskAssignee[] = plan.team
    ? plan.team.members.flatMap((member) =>
        member.user
          ? [{ id: member.user.id, name: member.user.name, email: member.user.email }]
          : [],
      )
    : plan.user
      ? [{ id: plan.user.id, name: plan.user.name, email: plan.user.email }]
      : [];

  return {
    today: new Date().toISOString().slice(0, 10),
    assignees,
    canEdit: plan.teamId
      ? membership?.role === "ADMIN" || membership?.role === "CONTRIBUTER"
      : plan.userId === userId,
    plan: {
      id: plan.id,
      title: plan.title,
      description: plan.description,
      type: plan.teamId ? "TEAM" : "PERSONAL",
      status,
      deadline: plan.deadline.toISOString().slice(0, 10),
      updatedAt: plan.updatedAt.toISOString().slice(0, 10),
      teamId: plan.teamId,
      ownerName: plan.user?.name ?? null,
      teamName: plan.team?.name ?? null,
      tasks: plan.task.map(
        (task): PlanTask => ({
          id: task.id,
          title: task.title,
          description: task.description,
          deadline: task.deadline?.toISOString().slice(0, 10) ?? null,
          status: task.completed ? "DONE" : "NOT_STARTED",
          assignee: task.assignedTo
            ? {
                id: task.assignedTo.id,
                name: task.assignedTo.name,
                email: task.assignedTo.email,
              }
            : null,
        }),
      ),
    },
  };
}
