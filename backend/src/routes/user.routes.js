
import { Router } from "express";

import {
    getUserProfile,
    getStorageUsage,
    reconcileStorage,
} from "../controllers/user.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

// All user routes require authentication
router.use(authMiddleware);

// GET logged-in user's profile
router.get("/profile", getUserProfile);

// GET storage usage and quota
router.get("/storage", getStorageUsage);

// POST storage reconciliation
router.post("/storage/reconcile", reconcileStorage);

export default router;
