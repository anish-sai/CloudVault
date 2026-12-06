import mongoose from "mongoose";

import Media from "../models/media.model.js";
import User from "../models/user.model.js";
import Folder from "../models/folder.model.js";
import asyncHandler from "../utils/asyncHandler.js";


import {
    uploadToCloudinary,
    deleteFromCloudinary,
} from "../services/cloudinary.service.js";

import {
    reserveStorage,
    releaseStorage,
} from "../utils/storageQuota.js";




export const uploadMedia = asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please select a file.",
        });
    }

    const userId = req.user.userId;
    const fileSize = req.file.size;

    // Validate user
    const user = await User.findById(userId);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found.",
        });
    }

    // Validate optional destination folder
    const { folderId } = req.body;

    let targetFolder = null;

    if (folderId !== undefined) {
        if (folderId === "root" || folderId === "null") {
            targetFolder = null;
        } else {
            if (!mongoose.isValidObjectId(folderId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid folder ID.",
                });
            }

            targetFolder = await Folder.findOne({
                _id: folderId,
                owner: userId,
            });

            if (!targetFolder) {
                return res.status(404).json({
                    success: false,
                    message: "Folder not found.",
                });
            }
        }
    }

    // STEP 1: Reserve quota atomically
    const reservedUser = await reserveStorage(userId, fileSize);

    if (!reservedUser) {
        return res.status(413).json({
            success: false,
            message: "Storage limit exceeded.",
        });
    }

    let cloudinaryResult = null;

    try {
        // STEP 2: Upload file to Cloudinary
        cloudinaryResult = await uploadToCloudinary(
            req.file.buffer
        );

        // STEP 3: Ensure returned size matches reservation
        if (cloudinaryResult.bytes !== fileSize) {
            throw new Error(
                "Uploaded file size does not match reserved size."
            );
        }

        // STEP 4: Save metadata in MongoDB
        const media = await Media.create({
            owner: userId,
            folder: targetFolder ? targetFolder._id : null,

            originalName: req.file.originalname,
            publicId: cloudinaryResult.public_id,
            assetId: cloudinaryResult.asset_id,
            secureUrl: cloudinaryResult.secure_url,
            resourceType: cloudinaryResult.resource_type,
            format: cloudinaryResult.format,
            mimeType: req.file.mimetype,
            size: cloudinaryResult.bytes,
            width: cloudinaryResult.width,
            height: cloudinaryResult.height,
            duration: cloudinaryResult.duration,
        });

        // STEP 5: Send response
        return res.status(201).json({
            success: true,
            message: "Media uploaded successfully.",
            media,
        });
    } catch (error) {
        // STEP 6: Compensate for failure
        if (cloudinaryResult) {
            try {
                await deleteFromCloudinary(
                    cloudinaryResult.public_id,
                    cloudinaryResult.resource_type
                );
            } catch (cleanupError) {
                console.error(
                    "Cloudinary cleanup failed:",
                    cleanupError
                );
            }
        }

        // STEP 7: Release reserved quota
        try {
            await releaseStorage(userId, fileSize);
        } catch (releaseError) {
            console.error(
                "Storage reservation release failed:",
                releaseError
            );
        }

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
        status: "active",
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

export const deleteMedia = asyncHandler(async (req, res) => {
    const { mediaId } = req.params;
    const userId = req.user.userId;

    if (!mongoose.isValidObjectId(mediaId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid media ID.",
        });
    }

    // Find media owned by current user
    const media = await Media.findOne({
        _id: mediaId,
        owner: userId,
    });

    if (!media) {
        return res.status(404).json({
            success: false,
            message: "Media not found.",
        });
    }

    // STEP 1: Mark media as deleting
    if (media.status !== "deleting") {
        media.status = "deleting";
        await media.save();
    }

    // STEP 2: Attempt Cloudinary deletion
    let cloudinaryResult;

    try {
        cloudinaryResult = await deleteFromCloudinary(
            media.publicId,
            media.resourceType
        );
    } catch (error) {
        console.error("Cloudinary delete failed:", error);

        return res.status(502).json({
            success: false,
            message: "Media deletion is pending. Please retry later.",
        });
    }

    // STEP 3: Treat already deleted file as success
    if (
        cloudinaryResult.result !== "ok" &&
        cloudinaryResult.result !== "not found"
    ) {
        return res.status(502).json({
            success: false,
            message: "Cloudinary deletion failed. Please retry.",
        });
    }


    // STEP 4: Perform MongoDB cleanup atomically
    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {
            const deleteResult = await Media.deleteOne(
                {
                    _id: media._id,
                    owner: userId,
                    status: "deleting",
                },
                { session }
            );

            if (deleteResult.deletedCount !== 1) {
                throw new Error(
                    "Media metadata could not be deleted."
                );
            }

            const userUpdate = await User.updateOne(
                {
                    _id: userId,
                    storageUsed: { $gte: media.size },
                },
                {
                    $inc: {
                        storageUsed: -media.size,
                    },
                },
                { session }
            );

            if (userUpdate.modifiedCount !== 1) {
                throw new Error(
                    "Storage counter could not be updated."
                );
            }
        });
    } finally {
        await session.endSession();
    }

    return res.status(200).json({
        success: true,
        message: "Media deleted successfully.",
    });

});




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
            status: "active",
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