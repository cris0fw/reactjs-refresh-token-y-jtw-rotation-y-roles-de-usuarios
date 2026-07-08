import { z } from "zod";

export const schema = z
  .object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
    confirmPassword: z
      .string()
      .min(6, "Re-password must be at least 6 characters long"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords invalid",
    path: ["confirmPassword"],
  });

export type FormValues = z.infer<typeof schema>;
