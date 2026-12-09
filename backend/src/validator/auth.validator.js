import { z } from "zod";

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

    password: z
        .string()
        .min(8, "Password must contain at least 8 characters")
        .max(72, "Password is too long"),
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