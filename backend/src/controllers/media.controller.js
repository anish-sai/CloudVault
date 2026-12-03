import mongoose from "mongoose";

import Media from "../models/media.model.js";
import User from "../models/user.model.js";
import Folder from "../models/folder.model.js";
import asyncHandler from "../utils/asyncHandler.js";


import {
    uploadToCloudinary,
    deleteFromCloudinary,
} from "../services/cloudinary.service.js";



export const uploadMedia = asyncHandler(async (req, res) => {
    // 1. Check whether file was uploaded
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please select a file.",
        });
    }

    // 2. Get logged-in user
    const user = await User.findById(req.user.userId);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    // 3. Get optional folderId from multipart form data
    const { folderId } = req.body;

    let targetFolder = null;

    // 4. If folderId is provided, validate the folder
    if (folderId !== undefined) {
        // "root" means upload to root, without a folder
        if (folderId === "root" || folderId === "null") {
            targetFolder = null;
        } else {
            // Check whether folderId is a valid MongoDB ObjectId
            if (!mongoose.isValidObjectId(folderId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid folder ID.",
                });
            }

            // Find folder belonging to the logged-in user
            targetFolder = await Folder.findOne({
                _id: folderId,
                owner: user._id,
            });

            // Folder does not exist or belongs to another user
            if (!targetFolder) {
                return res.status(404).json({
                    success: false,
                    message: "Folder not found.",
                });
            }
        }
    }

    // 5. Check user's storage quota
    if (user.storageUsed + req.file.size > user.storageLimit) {
        return res.status(413).json({
            success: false,
            message: "Storage limit exceeded.",
        });
    }

    // 6. Upload actual file to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer);

    try {
        // 7. Save file metadata in MongoDB
        const media = await Media.create({
            owner: user._id,

            // Automatically assign selected folder
            folder: targetFolder ? targetFolder._id : null,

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

        // 8. Update user's used storage
        await User.findByIdAndUpdate(user._id, {
            $inc: {
                storageUsed: result.bytes,
            },
        });

        // 9. Send success response
        return res.status(201).json({
            success: true,
            message: targetFolder
                ? "Media uploaded to folder successfully."
                : "Media uploaded to root successfully.",
            media,
        });
    } catch (error) {
        // 10. If database operation fails, attempt Cloudinary cleanup
        await deleteFromCloudinary(
            result.public_id,
            result.resource_type
        );

        throw error;
    }
});



const getPositiveInteger = (value, defaultValue) => {
    if (value === undefined) return defaultValue;

    if (!/^\d+$/.test(value)) return null;

    const number = Number(value);

    if (!Number.isSafeInteger(number) || number < 1) {
        return null;
    }

    return number;
};

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get all media of logged-in user


export const getMyMedia = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    // 1. Validate pagination
    const page = getPositiveInteger(req.query.page, 1);
    const limit = getPositiveInteger(req.query.limit, 20);

    if (!page || !limit || limit > 50) {
        return res.status(400).json({
            success: false,
            message: "Invalid page or limit. Maximum limit is 50.",
        });
    }

    // 2. Search by original filename
    const search =
        typeof req.query.search === "string"
            ? req.query.search.trim()
            : "";

    if (search.length > 100) {
        return res.status(400).json({
            success: false,
            message: "Search query is too long.",
        });
    }

    // 3. Filter by media type
    const type = req.query.type || "all";

    if (!["all", "image", "video"].includes(type)) {
        return res.status(400).json({
            success: false,
            message: "Invalid media type.",
        });
    }

    // 4. Sorting whitelist
    const sort = req.query.sort || "newest";

    const sortOptions = {
        newest: { createdAt: -1, _id: -1 },
        oldest: { createdAt: 1, _id: 1 },
        largest: { size: -1, _id: 1 },
        smallest: { size: 1, _id: 1 },
    };

    if (!sortOptions[sort]) {
        return res.status(400).json({
            success: false,
            message: "Invalid sorting option.",
        });
    }

    // 5. Base filter: only logged-in user's media
    const filter = {
        owner: userId,
    };

    // 6. Search filter
    if (search) {
        filter.originalName = {
            $regex: escapeRegex(search),
            $options: "i",
        };
    }

    // 7. Media type filter
    if (type !== "all") {
        filter.resourceType = type;
    }

    // 8. Folder filter
    const { folderId } = req.query;

    if (folderId !== undefined) {
        if (folderId === "root") {
            filter.folder = null;
        } else {
            if (
                typeof folderId !== "string" ||
                !mongoose.isValidObjectId(folderId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid folder ID.",
                });
            }

            const folder = await Folder.findOne({
                _id: folderId,
                owner: userId,
            });

            if (!folder) {
                return res.status(404).json({
                    success: false,
                    message: "Folder not found.",
                });
            }

            filter.folder = folder._id;
        }
    }

    // 9. Pagination
    const skip = (page - 1) * limit;

    // 10. Fetch records and count in parallel
    const [media, totalItems] = await Promise.all([
        Media.find(filter)
            .sort(sortOptions[sort])
            .skip(skip)
            .limit(limit),

        Media.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return res.status(200).json({
        success: true,
        message: "Media fetched successfully",
        media,
        pagination: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
        },
    });
});




// only login user can deleteMedia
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


export const getMediaById = asyncHandler(async (req, res) => {
    const { mediaId } = req.params;
    const userId = req.user.userId;

    // 1. Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(mediaId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid media ID.",
        });
    }

    // 2. Find media owned by logged-in user
    const media = await Media.findOne({
        _id: mediaId,
        owner: userId,
    });

    // 3. Handle not found
    if (!media) {
        return res.status(404).json({
            success: false,
            message: "Media not found.",
        });
    }

    // 4. Return media details
    return res.status(200).json({
        success: true,
        message: "Media fetched successfully",
        media,
    });
});