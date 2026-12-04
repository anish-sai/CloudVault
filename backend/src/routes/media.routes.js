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

import { validate } from "../middlewares/validate.middleware.js";

import {
    getMediaQuerySchema,
    mediaIdSchema,
    moveMediaSchema,
} from "../validator/media.validator.js";

const router = Router();

// Upload media
router.post(
    "/upload",
    authMiddleware,
    upload.single("file"),
    uploadMedia
);

// Get user's media with search, filter, sorting and pagination
router.get(
    "/",
    authMiddleware,
    validate(getMediaQuerySchema, "query"),
    getMyMedia
);

// Get single media details
router.get(
    "/:mediaId",
    authMiddleware,
    validate(mediaIdSchema, "params"),
    getMediaById
);

// Move media to folder or root
router.patch(
    "/:mediaId/folder",
    authMiddleware,
    validate(mediaIdSchema, "params"),
    validate(moveMediaSchema),
    moveMedia
);

// Delete media
router.delete(
    "/:mediaId",
    authMiddleware,
    validate(mediaIdSchema, "params"),
    deleteMedia
);

export default router;
