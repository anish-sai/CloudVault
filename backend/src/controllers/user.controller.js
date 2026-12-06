
import mongoose from "mongoose";

import User from "../models/user.model.js";
import Media from "../models/media.model.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/user/profile
// Fetch logged-in user's profile
export const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.userId).select(
        "-password -__v"
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    res.status(200).json({
        success: true,
        message: "User profile fetched successfully.",
        user,
    });
});

// GET /api/user/storage
// Fetch user's storage usage and quota
export const getStorageUsage = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.userId).select(
        "storageUsed storageLimit"
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    const storageUsed = user.storageUsed || 0;
    const storageLimit = user.storageLimit || 0;

    const storageRemaining = Math.max(
        storageLimit - storageUsed,
        0
    );

    const usagePercentage =
        storageLimit > 0
            ? Number(
                ((storageUsed / storageLimit) * 100).toFixed(2)
            )
            : 0;

    res.status(200).json({
        success: true,
        message: "Storage usage fetched successfully.",
        storage: {
            used: storageUsed,
            limit: storageLimit,
            remaining: storageRemaining,
            usagePercentage,
        },
    });
});

// POST /api/user/storage/reconcile
// Recalculate storageUsed using actual Media documents
export const reconcileStorage = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID.",
        });
    }

    const user = await User.findById(userId);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    // Calculate actual storage from active media
    // Also include legacy documents that don't have status yet
    const result = await Media.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(userId),
                $or: [
                    { status: "active" },
                    { status: { $exists: false } },
                ],
            },
        },
        {
            $group: {
                _id: null,
                totalSize: {
                    $sum: "$size",
                },
                totalFiles: {
                    $sum: 1,
                },
            },
        },
    ]);

    const actualStorageUsed = result[0]?.totalSize || 0;
    const totalFiles = result[0]?.totalFiles || 0;
    const previousStorageUsed = user.storageUsed || 0;

    // Correct user's storage counter
    user.storageUsed = actualStorageUsed;

    await user.save();

    res.status(200).json({
        success: true,
        message: "Storage reconciliation completed successfully.",
        storage: {
            previous: previousStorageUsed,
            actual: actualStorageUsed,
            limit: user.storageLimit,
            remaining: Math.max(
                (user.storageLimit || 0) - actualStorageUsed,
                0
            ),
            totalFiles,
            corrected: previousStorageUsed !== actualStorageUsed,
        },
    });
});
