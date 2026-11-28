import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";

import User from "../models/user.model.js";
import { config } from "../config/config.js";
import asyncHandler from "../utils/asyncHandler.js";
import { redisClient } from "../config/redis.js";

// REGISTER USER
export const register = async (req, res) => {
    const { name, email, password } = req.body;

    // Check whether user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return res.status(409).json({
            success: false,
            message: "Email is already registered",
        });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
        name,
        email,
        password: hashedPassword,
    });

    return res.status(201).json({
        success: true,
        message: "User registered successfully",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
        },
    });
};

// LOGIN USER
export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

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

    const token = jwt.sign(
        {
            userId: user._id.toString(),
            jti: randomUUID(),
        },
        config.JWT_SECRET,
        { expiresIn: "1d" }
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: config.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
        path: "/",
    });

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



export const getMe = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.userId).select(
        "-password"
    );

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


export const logout = asyncHandler(async (req, res) => {
    const remainingTime = req.user.exp - Math.floor(Date.now() / 1000);

    if (remainingTime > 0) {
        await redisClient.set(
            `blacklist:${req.user.jti}`,
            "revoked",
            { EX: remainingTime }
        );
    }

    res.clearCookie("token", {
        httpOnly: true,
        secure: config.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
});