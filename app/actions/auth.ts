"use server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { registerSchema, loginSchema } from "@/lib/validetions";
import { isAPIError } from "better-auth/api";
import { redirect } from "next/navigation";
export type returnType = {
  status: "success" | "error";
  message?: string;
  error?: {
    email?: string;
    password?: string;
    name?: string;
    auth?: string;
  };
};
export async function signOut() {
  await auth.api.signOut({
    headers: await headers(),
  });
  revalidatePath("/dashboard");
  redirect("/auth/signin");
}
export async function signIn(
  _prev: returnType | null,
  formData: FormData,
): Promise<returnType> {
  const parsedData = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsedData.success) {
    const error = parsedData.error.flatten().fieldErrors;
    return {
      status: "error",
      message: "Invalid input data",
      error: {
        email: error.email?.[0] || "",
        password: error.password?.[0] || "",
      },
    };
  }
  try {
    await auth.api.signInEmail({
      body: {
        email: parsedData.data.email,
        password: parsedData.data.password,
        callbackURL: "/dashboard",
      },
    });
  } catch (error) {
    if (isAPIError(error)) {
      return {
        status: "error",
        message: error.message,
        error: {
          auth: error.message,
        },
      };
    }
    return {
      status: "error",
      message: "An unexpected error occurred",
    };
  }
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function signUp(
  _prev: returnType | null,
  formData: FormData,
): Promise<returnType> {
  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");
  //zod validation
  const parsedData = registerSchema.safeParse({
    name: name,
    email: email,
    password: password,
  });
  //
  if (!parsedData.success) {
    const error = parsedData.error.flatten().fieldErrors;
    return {
      status: "error",
      message: "Invalid input data",
      error: {
        email: error.email?.[0] || "",
        password: error.password?.[0] || "",
        name: error.name?.[0] || "",
      },
    };
  }
  try {
    await auth.api.signUpEmail({
      body: {
        email: parsedData.data.email,
        password: parsedData.data.password,
        name: parsedData.data.name,
        callbackURL: "/dashboard",
      },
    });
  } catch (error) {
    if (isAPIError(error)) {
      return {
        status: "error",
        error: {
          auth: error.message,
        },
      };
    }
    return {
      status: "error",
      message: "An unexpected error occurred",
    };
  }
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
