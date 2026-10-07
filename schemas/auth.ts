import { z } from "zod";

export const nameSchemaRegex = new RegExp(/^([^0-9]*)$/);
export const nameSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(2, { message: `${label} is required` })
    .max(64, { message: `${label} is too long` })
    .regex(nameSchemaRegex, {
      message: `${label} cannot contain numbers`,
    });

export const emailSchema = z
  .email()
  .trim()
  .min(1, { message: "Email is required" })
  .max(64, { message: "Email is too long" });

export const passwordRegex = new RegExp(
  /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[!@#$%^&*]).{8,}$/
);
export const passwordSchema = z
  .string()
  .trim()
  .min(1, {
    message: "Password is required",
  })
  .max(64, { message: "Password is too long" })
  .regex(
    passwordRegex,
    "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, and one number"
  );
