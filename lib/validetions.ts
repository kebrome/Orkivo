import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(5).max(15),
  email: z.email("incorrect format"),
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
  email: z.email("incorrect format"),
  password: z
    .string()
    .min(8, "password should be atleast characters")
    .max(32, "password can not be more than 32 char"),
});
export const createTeam = z.object({
  name: z
    .string()
    .trim()
    .min(4, "team name should be atleast 4 digits ")
    .max(15, "team name can not be more than 15 char"),
  bio: z.string().max(50, "can not exceed 50 char"),
});
export type RegisterData = z.infer<typeof registerSchema>;
export type createTeamData = z.infer<typeof createTeam>;
export type LoginData = z.infer<typeof loginSchema>;
