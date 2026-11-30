import { Router } from "express";

import {
    uploadMedia,
    getMyMedia,
    deleteMedia,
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
router.get(
    "/",
    authMiddleware,
    getMyMedia
);

// Delete media
router.delete(
    "/:mediaId",
    authMiddleware,
    deleteMedia
);

export default router;