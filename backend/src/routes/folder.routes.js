import { Router } from "express";

import {
    createFolder,
    getMyFolders,
    renameFolder,
    deleteFolder,
} from "../controllers/folder.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

// Create folder
router.post(
    "/",
    authMiddleware,
    createFolder
);

// Get logged-in user's folders
router.get(
    "/",
    authMiddleware,
    getMyFolders
);

// Rename folder
router.patch(
    "/:folderId",
    authMiddleware,
    renameFolder
);

// Delete folder
router.delete(
    "/:folderId",
    authMiddleware,
    deleteFolder
);

export default router;