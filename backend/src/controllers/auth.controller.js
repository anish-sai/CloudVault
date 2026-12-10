
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
    createHash,
    randomInt,
    randomUUID,
    timingSafeEqual,
} from "crypto";

import User from "../models/user.model.js";
import { config } from "../config/config.js";
import asyncHandler from "../utils/asyncHandler.js";
import { redisClient } from "../config/redis.js";
import { validateRealEmailDomain } from "../utils/emailValidation.js";
import { sendVerificationOtpEmail } from "../services/email.service.js";

const OTP_TTL_SECONDS = 10 * 60;
const OTP_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;

// Cookie options
const authCookieOptions = {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: config.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
};

// Hash OTP
const hashOtp = (otp) =>
    createHash("sha256").update(otp).digest("hex");

// Generate JWT and set authentication cookie
const issueAuthCookie = (res, userId) => {
    const token = jwt.sign(
        {
            userId: userId.toString(),
            jti: randomUUID(),
        },
        config.JWT_SECRET,
        { expiresIn: "1d" }
    );

    res.cookie("token", token, authCookieOptions);
};

// Generate and send OTP
const createAndSendOtp = async (email, name) => {
    const otp = randomInt(100000, 1000000).toString();
    const hashed = hashOtp(otp);

    await redisClient.set(`otp:${email}`, hashed, {
        EX: OTP_TTL_SECONDS,
    });

    await redisClient.del(`otp_attempts:${email}`);

    await redisClient.set(`otp_cooldown:${email}`, "1", {
        EX: OTP_COOLDOWN_SECONDS,
    });

    await sendVerificationOtpEmail(email, name, otp);
};

// REGISTER USER
export const register = asyncHandler(async (req, res) => {
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const { password } = req.body;

    const domainCheck = await validateRealEmailDomain(email);

    if (!domainCheck.valid) {
        return res.status(400).json({
            success: false,
            message: domainCheck.reason,
        });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser && existingUser.isVerified) {
        return res.status(409).json({
            success: false,
            message: "Email is already registered",
        });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    if (existingUser && !existingUser.isVerified) {
        existingUser.name = name;
        existingUser.password = hashedPassword;
        existingUser.verificationExpiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );

        await existingUser.save();
    } else {
        await User.create({
            name,
            email,
            password: hashedPassword,
            isVerified: false,
        });
    }

    await createAndSendOtp(email, name);

    return res.status(201).json({
        success: true,
        requiresVerification: true,
        message: "Verification code sent to your email.",
        email,
    });
});

// VERIFY EMAIL OTP
export const verifyEmail = asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const otp = req.body.otp.trim();

    const attempts = Number(
        (await redisClient.get(`otp_attempts:${email}`)) || 0
    );

    if (attempts >= MAX_OTP_ATTEMPTS) {
        await redisClient.del(`otp:${email}`);

        return res.status(429).json({
            success: false,
            message: "Too many invalid attempts. Please request a new code.",
        });
    }

    const storedHash = await redisClient.get(`otp:${email}`);

    if (!storedHash) {
        return res.status(400).json({
            success: false,
            message: "Verification code expired. Please request a new one.",
        });
    }

    const storedBuf = Buffer.from(storedHash, "hex");
    const inputBuf = Buffer.from(hashOtp(otp), "hex");

    const isMatch =
        storedBuf.length === inputBuf.length &&
        timingSafeEqual(storedBuf, inputBuf);

    if (!isMatch) {
        const nextAttempts = await redisClient.incr(
            `otp_attempts:${email}`
        );

        if (nextAttempts === 1) {
            await redisClient.expire(
                `otp_attempts:${email}`,
                OTP_TTL_SECONDS
            );
        }

        return res.status(400).json({
            success: false,
            message: "Invalid verification code.",
        });
    }

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    user.isVerified = true;
    user.verificationExpiresAt = undefined;

    await user.save();

    await redisClient.del(
        `otp:${email}`,
        `otp_attempts:${email}`,
        `otp_cooldown:${email}`
    );

    issueAuthCookie(res, user._id);

    return res.status(200).json({
        success: true,
        message: "Email verified successfully.",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
        },
    });
});

// RESEND VERIFICATION OTP
export const resendOtp = asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();

    const onCooldown = await redisClient.get(
        `otp_cooldown:${email}`
    );

    if (onCooldown) {
        return res.status(429).json({
            success: false,
            message: "Please wait 60 seconds before requesting another code.",
        });
    }

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "Account not found. Please sign up first.",
        });
    }

    if (user.isVerified) {
        return res.status(400).json({
            success: false,
            message: "Email is already verified. Please sign in.",
        });
    }

    await createAndSendOtp(email, user.name);

    return res.status(200).json({
        success: true,
        message: "A new verification code has been sent.",
    });
});

// LOGIN USER
export const login = asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password",
        });
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password",
        });
    }

    if (!user.isVerified) {
        return res.status(403).json({
            success: false,
            requiresVerification: true,
            email: user.email,
            message: "Please verify your email before logging in.",
        });
    }

    issueAuthCookie(res, user._id);

    return res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
        },
    });
});

// GET CURRENT USER
export const getMe = asyncHandler(async (req, res) => {
    const user = await User.findById(
        req.user.userId
    ).select("-password");

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found",
        });
    }

    return res.status(200).json({
        success: true,
        user,
    });
});

// LOGOUT USER
export const logout = asyncHandler(async (req, res) => {
    const remainingTime =
        req.user.exp - Math.floor(Date.now() / 1000);

    if (remainingTime > 0) {
        await redisClient.set(
            `blacklist:${req.user.jti}`,
            "revoked",
            { EX: remainingTime }
        );
    }

    res.clearCookie("token", {
        httpOnly: authCookieOptions.httpOnly,
        secure: authCookieOptions.secure,
        sameSite: authCookieOptions.sameSite,
        path: authCookieOptions.path,
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
});
