import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/user.model.js";

const DEMO_EMAIL = "demo@cloudvault.app";
const DEMO_PASSWORD = "Demo@1234";
const DEMO_STORAGE_LIMIT = 150 * 1024 * 1024; // 150 MB safe cap

const seedDemoUser = async () => {
    try {
        await connectDB();

        const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12);

        const existing = await User.findOne({ email: DEMO_EMAIL });

        if (existing) {
            existing.name = "CloudVault Demo";
            existing.password = hashedPassword;
            existing.isVerified = true;
            existing.verificationExpiresAt = undefined;
            existing.storageLimit = DEMO_STORAGE_LIMIT;
            await existing.save();
            console.log("Demo user updated successfully.");
        } else {
            await User.create({
                name: "CloudVault Demo",
                email: DEMO_EMAIL,
                password: hashedPassword,
                isVerified: true,
                verificationExpiresAt: undefined,
                storageLimit: DEMO_STORAGE_LIMIT,
            });
            console.log("Demo user created successfully.");
        }
    } catch (error) {
        console.error("Failed to seed demo user:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedDemoUser();