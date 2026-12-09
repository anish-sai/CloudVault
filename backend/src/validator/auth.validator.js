import { z } from "zod";

const strongPasswordSchema = z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password cannot exceed 72 characters")
    .regex(/[A-Z]/, "Password must contain at least 1 uppercase letter (A-Z)")
    .regex(/[a-z]/, "Password must contain at least 1 lowercase letter (a-z)")
    .regex(/\d/, "Password must contain at least 1 number (0-9)")
    .regex(
        /[^A-Za-z0-9\s]/,
        "Password must contain at least 1 special character (@#$%&!)"
    )
    .refine((val) => !/\s/.test(val), "Password cannot contain spaces");

export const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(50, "Name cannot exceed 50 characters"),

    email: z
        .string()
        .trim()
        .email("Please provide a valid email")
        .transform((email) => email.toLowerCase()),

    password: strongPasswordSchema,
});

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please provide a valid email")
        .transform((email) => email.toLowerCase()),

    password: z
        .string()
        .min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please provide a valid email")
        .transform((email) => email.toLowerCase()),

    otp: z
        .string()
        .trim()
        .regex(/^\d{6}$/, "Verification code must be 6 digits"),
});

export const resendOtpSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please provide a valid email")
        .transform((email) => email.toLowerCase()),
});