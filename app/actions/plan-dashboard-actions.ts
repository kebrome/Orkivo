"use server";

import { Prisma } from "@/app/generated/prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type {
  CreatePlanTaskInput,
  PlanActionState,
  UpdatePlanInput,
  UpdatePlanTaskInput,
} from "@/lib/plan-dashboard-types";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const planTaskFields = {
  planId: z.string().trim().min(1),
  title: z.string().trim().min(1, "Enter a task title.").max(120),
  description: z.string().trim().max(300),
  deadline: z.union([z.literal(""), z.iso.date()]),
  status: z.enum(["NOT_STARTED", "DONE"]),
  assigneeId: z.string().trim(),
};

const createPlanTaskSchema = z.object(planTaskFields);
const updatePlanTaskSchema = z.object({
  ...planTaskFields,
  taskId: z.string().trim().min(1),
});

const updatePlanSchema = z.object({
  planId: z.string().trim().min(1),
  title: z.string().trim().min(1, "Enter a plan title.").max(100),
  description: z.string().trim().max(500),
  deadline: z.iso.date(),
  status: z.enum(["NOT_STARTED", "ONGOING", "DONE"]),
});

const deleteTaskSchema = z.object({
  planId: z.string().trim().min(1),
  taskId: z.string().trim().min(1),
});

const deletePlanSchema = z.object({
  planId: z.string().trim().min(1),
});

export async function createPlanTaskAction(
  input: CreatePlanTaskInput,
): Promise<PlanActionState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return { success: false, message: "Please sign in to create tasks." };
  }

  const parsed = createPlanTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Enter valid task details.",
    };
  }

  const plan = await findEditablePlan(parsed.data.planId, session.user.id);
  if (!plan) {
    return {
      success: false,
      message: "You do not have permission to change this plan.",
    };
  }
  if (!(await isEligibleAssignee(plan, parsed.data.assigneeId))) {
    return {
      success: false,
      message: "Choose an eligible member for this plan.",
    };
  }

  try {
    await prisma.task.create({
      data: { ...getTaskData(parsed.data), planId: plan.id },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "This plan already has a task with that title.",
      };
    }
    throw error;
  }

  revalidatePlanPaths(plan.id, plan.teamId);
  return { success: true, message: "Task created." };
}

export async function updatePlanTaskAction(
  input: UpdatePlanTaskInput,
): Promise<PlanActionState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return { success: false, message: "Please sign in to update tasks." };
  }

  const parsed = updatePlanTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Enter valid task details.",
    };
  }

  const plan = await findEditablePlan(parsed.data.planId, session.user.id);
  if (!plan) {
    return {
      success: false,
      message: "You do not have permission to change this plan.",
    };
  }
  if (!(await isEligibleAssignee(plan, parsed.data.assigneeId))) {
    return {
      success: false,
      message: "Choose an eligible member for this plan.",
    };
  }

  try {
    const result = await prisma.task.updateMany({
      where: { id: parsed.data.taskId, planId: plan.id },
      data: getTaskData(parsed.data),
    });
    if (result.count === 0) {
      return { success: false, message: "Task not found in this plan." };
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "This plan already has a task with that title.",
      };
    }
    throw error;
  }

  revalidatePlanPaths(plan.id, plan.teamId);
  return { success: true, message: "Task updated." };
}

export async function deletePlanTaskAction(input: {
  planId: string;
  taskId: string;
}): Promise<PlanActionState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return { success: false, message: "Please sign in to delete tasks." };
  }

  const parsed = deleteTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: "Choose a task to delete." };
  }

  const plan = await findEditablePlan(parsed.data.planId, session.user.id);
  if (!plan) {
    return {
      success: false,
      message: "You do not have permission to change this plan.",
    };
  }

  const result = await prisma.task.deleteMany({
    where: { id: parsed.data.taskId, planId: plan.id },
  });
  if (result.count === 0) {
    return { success: false, message: "Task not found in this plan." };
  }

  revalidatePlanPaths(plan.id, plan.teamId);
  return { success: true, message: "Task deleted." };
}

export async function updatePlanAction(
  input: UpdatePlanInput,
): Promise<PlanActionState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return { success: false, message: "Please sign in to update this plan." };
  }

  const parsed = updatePlanSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Enter valid plan details.",
    };
  }

  const plan = await findEditablePlan(parsed.data.planId, session.user.id);
  if (!plan) {
    return {
      success: false,
      message: "You do not have permission to change this plan.",
    };
  }

  try {
    await prisma.plan.update({
      where: { id: plan.id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        deadline: new Date(`${parsed.data.deadline}T00:00:00.000Z`),
        status: parsed.data.status,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "A plan with that title already exists.",
      };
    }
    throw error;
  }

  revalidatePlanPaths(plan.id, plan.teamId);
  return { success: true, message: "Plan updated." };
}

export async function deletePlanAction(input: {
  planId: string;
}): Promise<PlanActionState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return { success: false, message: "Please sign in to delete this plan." };
  }

  const parsed = deletePlanSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: "Choose a plan to delete." };
  }

  const plan = await findEditablePlan(parsed.data.planId, session.user.id);
  if (!plan) {
    return {
      success: false,
      message: "You do not have permission to change this plan.",
    };
  }

  await prisma.plan.delete({ where: { id: plan.id } });
  revalidatePath("/dashboard");
  if (plan.teamId) {
    revalidatePath(`/dashboard/teams/${plan.teamId}`);
  }
  return { success: true, message: "Plan deleted." };
}

async function findEditablePlan(planId: string, userId: string) {
  const plan = await prisma.plan.findUnique({
    where: { id: planId },
    select: { id: true, userId: true, teamId: true },
  });
  if (!plan) {
    return null;
  }

  if (plan.teamId === null) {
    return plan.userId === userId ? plan : null;
  }

  const membership = await prisma.teamMembership.findUnique({
    where: { teamId_userId: { teamId: plan.teamId, userId } },
    select: { role: true },
  });
  if (
    membership?.role !== "ADMIN" &&
    membership?.role !== "CONTRIBUTER"
  ) {
    return null;
  }

  return plan;
}

async function isEligibleAssignee(
  plan: { userId: string | null; teamId: string | null },
  assigneeId: string,
) {
  if (!assigneeId) {
    return true;
  }
  if (plan.teamId === null) {
    return plan.userId === assigneeId;
  }

  const membership = await prisma.teamMembership.findUnique({
    where: { teamId_userId: { teamId: plan.teamId, userId: assigneeId } },
    select: { id: true },
  });
  return membership !== null;
}

function getTaskData(input: {
  title: string;
  description: string;
  deadline: string;
  status: "NOT_STARTED" | "DONE";
  assigneeId: string;
}) {
  return {
    title: input.title,
    description: input.description || null,
    deadline: input.deadline
      ? new Date(`${input.deadline}T00:00:00.000Z`)
      : null,
    completed: input.status === "DONE",
    assignedToId: input.assigneeId || null,
  };
}

function revalidatePlanPaths(planId: string, teamId: string | null) {
  revalidatePath(`/dashboard/plans/${planId}`);
  revalidatePath("/dashboard");
  if (teamId) {
    revalidatePath(`/dashboard/teams/${teamId}`);
  }
}
