"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
});

export type UpdateProfileResult =
  | { success: false; message: string }
  | { success: true; message: string; name: string };

export async function updateProfileAction(input: {
  name: string;
}): Promise<UpdateProfileResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return { success: false, message: "Please sign in to update your profile." };
  }

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Enter a valid name.",
    };
  }

  const result = await prisma.user.updateMany({
    where: { id: session.user.id },
    data: { name: parsed.data.name },
  });
  if (result.count === 0) {
    return { success: false, message: "Your profile could not be found." };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return {
    success: true,
    message: "Your profile has been updated.",
    name: parsed.data.name,
  };
}
