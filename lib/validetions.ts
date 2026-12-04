import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(5).max(15),
  email: z.email("invalid email format"),
  password: z
    .string()
    .min(8, "password should be atleast 8 characters")
    .max(32, "password can not be more than 32 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      "password must contain at least one uppercase letter, one lowercase letter, one number and one special character",
    ),
});
export const loginSchema = z.object({
  email: z.email("invalid email format"),
  password: z
    .string()
    .min(8, "password should be atleast 8 characters")
    .max(32, "password can not be more than 32 characters"),
});
export const createTeam = z.object({
  name: z
    .string()
    .trim()
    .min(4, "team name should be atleast 4 characters")
    .max(15, "team name can not be more than 15 characters"),
  description: z.string().max(500, "can not exceed 500 characters"),
});
export const createPlan = z.object({
  name: z
    .string()
    .trim()
    .min(4, "plan name should be atleast 4 characters")
    .max(15, "plan name can not be more than 15 characters"),
  description: z.string().max(500, "can not exceed 500 characters"),
  deadline: z.iso.date(),
});
export const addTeamMember = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address.")),
  role: z.enum(["ADMIN", "CONTRIBUTER", "VIEWER"], {
    error: "Choose a valid team role.",
  }),
});

export type RegisterData = z.infer<typeof registerSchema>;
export type createTeamData = z.infer<typeof createTeam>;
export type createPlanData = z.infer<typeof createPlan>;
export type AddTeamMemberData = z.infer<typeof addTeamMember>;
export type LoginData = z.infer<typeof loginSchema>;
