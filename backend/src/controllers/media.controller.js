import Media from "../models/media.model.js";
import User from "../models/user.model.js";
import Folder from "../models/folder.model.js";

import {
    uploadToCloudinary,
    deleteFromCloudinary,
} from "../services/cloudinary.service.js";

import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";

export const uploadMedia = asyncHandler(
    async (req, res) => {
        // 1. Check whether file exists
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file",
            });
        }

        // 2. Find logged-in user
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // 3. Check storage limit
        if (
            user.storageUsed + req.file.size >
            user.storageLimit
        ) {
            return res.status(413).json({
                success: false,
                message: "Storage limit exceeded",
            });
        }

        // 4. Upload file to Cloudinary
        const result = await uploadToCloudinary(
            req.file.buffer
        );

        try {
            // 5. Save metadata in MongoDB
            const media = await Media.create({
                owner: user._id,
                originalName: req.file.originalname,
                publicId: result.public_id,
                assetId: result.asset_id,
                secureUrl: result.secure_url,
                resourceType: result.resource_type,
                format: result.format,
                mimeType: req.file.mimetype,
                size: result.bytes,
                width: result.width,
                height: result.height,
                duration: result.duration,
            });

            // 6. Update user storage usage
            await User.findByIdAndUpdate(user._id, {
                $inc: {
                    storageUsed: result.bytes,
                },
            });

            return res.status(201).json({
                success: true,
                message: "Media uploaded successfully",
                media,
            });

        } catch (error) {
            // Cleanup Cloudinary file if DB save fails
            await deleteFromCloudinary(
                result.public_id,
                result.resource_type
            );

            throw error;
        }
    }
);


// Get all media of logged-in user

export const getMyMedia = asyncHandler(
    async (req, res) => {
        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            50,
            Math.max(
                1,
                Number.parseInt(req.query.limit, 10) || 20
            )
        );

        const skip = (page - 1) * limit;

        // Base filter: only logged-in user's media
        const filter = {
            owner: req.user.userId,
        };

        // Optional folder filtering
        if (req.query.folderId !== undefined) {
            if (req.query.folderId === "root") {
                filter.folder = null;
            } else {
                if (!mongoose.isValidObjectId(req.query.folderId)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid folder ID",
                    });
                }

                const folder = await Folder.findOne({
                    _id: req.query.folderId,
                    owner: req.user.userId,
                });

                if (!folder) {
                    return res.status(404).json({
                        success: false,
                        message: "Folder not found",
                    });
                }

                filter.folder = folder._id;
            }
        }

        const media = await Media.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Media.countDocuments(filter);

        return res.status(200).json({
            success: true,
            media,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
);


export const deleteMedia = asyncHandler(
    async (req, res) => {
        const { mediaId } = req.params;

        // 1. Validate MongoDB ObjectId
        if (!mongoose.isValidObjectId(mediaId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media ID",
            });
        }

        // 2. Find media owned by logged-in user
        const media = await Media.findOne({
            _id: mediaId,
            owner: req.user.userId,
        });

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media not found",
            });
        }

        // 3. Delete actual file from Cloudinary
        const result = await deleteFromCloudinary(
            media.publicId,
            media.resourceType
        );

        if (result.result !== "ok" &&
            result.result !== "not found") {
            return res.status(502).json({
                success: false,
                message: "Unable to delete media from storage",
            });
        }

        // 4. Delete metadata from MongoDB
        await Media.deleteOne({
            _id: media._id,
        });

        // 5. Reduce user's storage usage
        await User.updateOne(
            { _id: req.user.userId },
            {
                $inc: {
                    storageUsed: -media.size,
                },
            }
        );

        return res.status(200).json({
            success: true,
            message: "Media deleted successfully",
        });
    }
);



export const moveMedia = asyncHandler(
    async (req, res) => {
        const { mediaId } = req.params;
        const { folderId } = req.body;

        // 1. Validate media ID
        if (!mongoose.isValidObjectId(mediaId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media ID",
            });
        }

        // 2. Check that folderId was provided
        // null means move to root
        if (folderId === undefined) {
            return res.status(400).json({
                success: false,
                message: "folderId is required. Use null for root.",
            });
        }

        // 3. Find media owned by logged-in user
        const media = await Media.findOne({
            _id: mediaId,
            owner: req.user.userId,
        });

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media not found",
            });
        }

        // 4. If a folder ID is provided, verify its ownership
        if (folderId !== null) {
            if (!mongoose.isValidObjectId(folderId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid folder ID",
                });
            }

            const folder = await Folder.findOne({
                _id: folderId,
                owner: req.user.userId,
            });

            if (!folder) {
                return res.status(404).json({
                    success: false,
                    message: "Folder not found",
                });
            }

            media.folder = folder._id;
        } else {
            // Move media to root
            media.folder = null;
        }

        // 5. Save updated media
        await media.save();

        return res.status(200).json({
            success: true,
            message: "Media moved successfully",
            media,
        });
    }
);