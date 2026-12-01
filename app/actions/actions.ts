"use server";
import { createTeam } from "@/lib/validetions";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function createTeamAction(
  _previousState: { success: boolean; message: string },
  formData: FormData,
) {
  const name = formData.get("name");
  const bio = formData.get("bio");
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
    bio: bio,
  });
  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0]?.message ?? "Invalid team details.",
    };
  }
  try {
    await prisma.$transaction(async (tx) => {
      const team = await tx.team.create({
        data: {
          name: result.data.name,
          bio: result.data.bio,
        },
      });
      await tx.teamMembership.create({
        data: {
          userId: userId,
          teamId: team.id,
          role: "OWNER",
        },
      });
    });
    return {
      success: true,
      message: "Team created successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to create the team. Please try again.",
    };
  }
}
