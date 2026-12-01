import Folder from "../models/folder.model.js";
import Media from "../models/media.model.js";
import asyncHandler from "../utils/asyncHandler.js";

// CREATE FOLDER
export const createFolder = asyncHandler(
    async (req, res) => {
        const { name } = req.body;

        // 1. Validate folder name
        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Folder name is required",
            });
        }

        const cleanName = name.trim();

        if (cleanName.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Folder name cannot exceed 50 characters",
            });
        }

        // 2. Create folder
        let folder;

        try {
            folder = await Folder.create({
                owner: req.user.userId,
                name: cleanName,
                nameLower: cleanName.toLowerCase(),
            });
        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "A folder with this name already exists",
                });
            }

            throw error;
        }

        return res.status(201).json({
            success: true,
            message: "Folder created successfully",
            folder,
        });
    }
);


// GET MY FOLDERS
export const getMyFolders = asyncHandler(
    async (req, res) => {
        const folders = await Folder.find({
            owner: req.user.userId,
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: folders.length,
            folders,
        });
    }
);


// RENAME FOLDER
export const renameFolder = asyncHandler(
    async (req, res) => {
        const { folderId } = req.params;
        const { name } = req.body;

        // 1. Validate name
        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "New folder name is required",
            });
        }

        const cleanName = name.trim();

        if (cleanName.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Folder name cannot exceed 50 characters",
            });
        }

        // 2. Find folder belonging to logged-in user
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

        // 3. Update folder name
        folder.name = cleanName;
        folder.nameLower = cleanName.toLowerCase();

        await folder.save();

        return res.status(200).json({
            success: true,
            message: "Folder renamed successfully",
            folder,
        });
    }
);


// DELETE FOLDER
export const deleteFolder = asyncHandler(
    async (req, res) => {
        const { folderId } = req.params;

        // 1. Find folder and verify ownership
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

        // 2. Move its media to root
        await Media.updateMany(
            {
                folder: folder._id,
                owner: req.user.userId,
            },
            {
                $set: {
                    folder: null,
                },
            }
        );

        // 3. Delete folder
        await Folder.deleteOne({
            _id: folder._id,
        });

        return res.status(200).json({
            success: true,
            message: "Folder deleted successfully. Its media is now in root.",
        });
    }
);