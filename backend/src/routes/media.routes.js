import { Router } from "express";

import {
    uploadMedia,
    getMyMedia,
    deleteMedia,
    moveMedia,
    getMediaById,
} from "../controllers/media.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = Router();

// Upload media
router.post(
    "/upload",
    authMiddleware,
    upload.single("file"),
    uploadMedia
);

// Get logged-in user's media
// Supports search, filtering, sorting and pagination
router.get(
    "/",
    authMiddleware,
    getMyMedia
);

// Get single media details
router.get(
    "/:mediaId",
    authMiddleware,
    getMediaById
);

// Move media to a folder or root
router.patch(
    "/:mediaId/folder",
    authMiddleware,
    moveMedia
);

// Delete media
router.delete(
    "/:mediaId",
    authMiddleware,
    deleteMedia
);

export default router;
