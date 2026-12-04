"use server";
import { Prisma } from "@/app/generated/prisma/client";
import { addTeamMember, createPlan, createTeam } from "@/lib/validetions";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type {
  CreatePlanActionState,
  CreateTeamActionState,
} from "@/lib/dashboard-types";
import type {
  AddUserToTeamActionState,
  CreateTeamPlanActionState,
} from "@/lib/team-dashboard-types";

export async function createTeamAction(
  _previousState: CreateTeamActionState,
  formData: FormData,
): Promise<CreateTeamActionState> {
  const name = formData.get("name");
  const description = formData.get("description");
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const userId = session?.user.id;
  if (!userId) {
    return {
      success: false,
      message: "Please sign in to create a team.",
    };
  }
  const result = createTeam.safeParse({
    name: name,
    description: description,
  });
  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0]?.message ?? "Invalid team details.",
    };
  }
  let createdTeam;
  try {
    createdTeam = await prisma.$transaction(async (tx) => {
      const team = await tx.team.create({
        data: {
          name: result.data.name,
          description: result.data.description,
        },
      });
      await tx.teamMembership.create({
        data: {
          userId: userId,
          teamId: team.id,
          role: "ADMIN",
        },
      });
      return team;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return {
        success: false,
        message: "Unable to create the team. Please try again.",
      };
    }
    throw error;
  }

  revalidatePath("/dashboard");
  return {
    success: true,
    message: "Team created successfully.",
    team: {
      id: createdTeam.id,
      name: createdTeam.name,
      description: createdTeam.description,
    },
  };
}
export async function createPlanAction(
  _previousState: CreatePlanActionState,
  formData: FormData,
): Promise<CreatePlanActionState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const userId = session?.user.id;
  if (!userId) {
    return {
      success: false,
      message: "Please sign in to create a plan.",
    };
  }

  const validatedData = createPlan.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    deadline: formData.get("deadline"),
  });
  if (!validatedData.success) {
    return {
      success: false,
      message:
        validatedData.error.issues[0]?.message ?? "Invalid plan details.",
    };
  }

  let createdPlan;
  try {
    createdPlan = await prisma.plan.create({
      data: {
        title: validatedData.data.name,
        description: validatedData.data.description,
        deadline: new Date(`${validatedData.data.deadline}T00:00:00.000Z`),
        userId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        deadline: true,
        updatedAt: true,
        task: {
          select: {
            completed: true,
          },
        },
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "You already have a plan with this title.",
      };
    }
    throw error;
  }

  revalidatePath("/dashboard");
  return {
    success: true,
    message: "Plan created successfully.",
    plan: {
      id: createdPlan.id,
      name: createdPlan.title,
      type: "personal",
      description: createdPlan.description,
      deadline: createdPlan.deadline.toISOString(),
      completedTasks: createdPlan.task.filter((task) => task.completed).length,
      totalTasks: createdPlan.task.length,
      updatedAt: createdPlan.updatedAt.toISOString(),
    },
  };
}
export async function createTeamPlanAction(
  _previousState: CreateTeamPlanActionState,
  formData: FormData,
): Promise<CreateTeamPlanActionState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const userId = session?.user.id;
  if (!userId) {
    return {
      success: false,
      message: "Please sign in to create a team plan.",
    };
  }

  const teamIdValue = formData.get("teamId");
  const teamId = typeof teamIdValue === "string" ? teamIdValue.trim() : "";
  if (!teamId) {
    return {
      success: false,
      message: "Choose a team before creating a plan.",
    };
  }

  const validatedData = createPlan.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    deadline: formData.get("deadline"),
  });
  if (!validatedData.success) {
    return {
      success: false,
      message:
        validatedData.error.issues[0]?.message ?? "Invalid plan details.",
    };
  }

  const membership = await prisma.teamMembership.findFirst({
    where: { teamId, userId },
    select: { role: true },
  });
  if (!membership) {
    return {
      success: false,
      message: "You are not a member of this team.",
    };
  }
  if (membership.role === "VIEWER") {
    return {
      success: false,
      message: "Viewers cannot create team plans.",
    };
  }

  let createdPlan;
  try {
    createdPlan = await prisma.plan.create({
      data: {
        title: validatedData.data.name,
        description: validatedData.data.description,
        deadline: new Date(`${validatedData.data.deadline}T00:00:00.000Z`),
        teamId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        deadline: true,
        updatedAt: true,
        task: {
          select: {
            completed: true,
          },
        },
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "This team already has a plan with that title.",
      };
    }
    throw error;
  }

  revalidatePath(`/dashboard/teams/${teamId}`);
  revalidatePath("/dashboard");
  return {
    success: true,
    message: "Team plan created successfully.",
    plan: {
      id: createdPlan.id,
      title: createdPlan.title,
      description: createdPlan.description,
      deadline: createdPlan.deadline.toISOString(),
      updatedAt: createdPlan.updatedAt.toISOString(),
      completedTasks: createdPlan.task.filter((task) => task.completed).length,
      totalTasks: createdPlan.task.length,
      status: "PLANNED",
      type: "TEAM",
    },
  };
}
export async function addUserToTeamAction(
  _previousState: AddUserToTeamActionState,
  formData: FormData,
): Promise<AddUserToTeamActionState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const actorId = session?.user.id;
  if (!actorId) {
    return {
      success: false,
      message: "Please sign in to add a team member.",
    };
  }

  const teamIdValue = formData.get("teamId");
  const teamId = typeof teamIdValue === "string" ? teamIdValue.trim() : "";
  if (!teamId) {
    return {
      success: false,
      message: "Choose a team before adding a member.",
    };
  }

  const validatedData = addTeamMember.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!validatedData.success) {
    return {
      success: false,
      message:
        validatedData.error.issues[0]?.message ?? "Enter a valid email address.",
    };
  }

  const adminMembership = await prisma.teamMembership.findFirst({
    where: { userId: actorId, teamId },
    select: { role: true },
  });
  if (adminMembership?.role !== "ADMIN") {
    return {
      success: false,
      message: "Only team admins can add members.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { email: validatedData.data.email },
    select: { id: true, name: true, email: true },
  });
  if (!user) {
    return {
      success: false,
      message: "No account was found for that email address.",
    };
  }

  const existingMembership = await prisma.teamMembership.findFirst({
    where: { userId: user.id, teamId },
    select: { id: true },
  });
  if (existingMembership) {
    return {
      success: false,
      message: "This user is already a member of the team.",
    };
  }

  let membership;
  try {
    membership = await prisma.teamMembership.create({
      data: {
        userId: user.id,
        teamId,
        role: validatedData.data.role,
      },
      select: {
        id: true,
        role: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "This user is already a member of the team.",
      };
    }
    throw error;
  }

  revalidatePath(`/dashboard/teams/${teamId}`);
  return {
    success: true,
    message: "Team member added successfully.",
    member: {
      id: membership.id,
      name: user.name,
      email: user.email,
      role: membership.role,
    },
  };
}
