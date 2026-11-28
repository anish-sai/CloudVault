import jwt from "jsonwebtoken";

import { config } from "../config/config.js";
import { redisClient } from "../config/redis.js";
import asyncHandler from "../utils/asyncHandler.js";

export const authMiddleware = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Please login first",
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(token, config.JWT_SECRET);
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }

    const isRevoked = await redisClient.get(`blacklist:${decoded.jti}`);

    if (isRevoked) {
        return res.status(401).json({
            success: false,
            message: "Session expired. Please login again",
        });
    }

    req.user = {
        userId: decoded.userId,
        jti: decoded.jti,
        exp: decoded.exp,
    };

    next();
});