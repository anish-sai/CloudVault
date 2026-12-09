import { Router } from "express";

import {
    register,
    verifyEmail,
    resendOtp,
    login,
    getMe,
    logout,
} from "../controllers/auth.controller.js";

import { validate } from "../middlewares/validate.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

import {
    registerSchema,
    verifyEmailSchema,
    resendOtpSchema,
    loginSchema,
} from "../validator/auth.validator.js";

import { authLimiter } from "../middlewares/rateLimit.middleware.js";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/verify-email", authLimiter, validate(verifyEmailSchema), verifyEmail);
router.post("/resend-otp", authLimiter, validate(resendOtpSchema), resendOtp);
router.post("/login", authLimiter, validate(loginSchema), login);
router.get("/me", authMiddleware, getMe);
router.post("/logout", authMiddleware, logout);

export default router;