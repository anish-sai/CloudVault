import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: 2,
            maxlength: 50,
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 8,
            select: false,
        },

        avatar: {
            type: String,
            default: "",
        },

        isVerified: {
            type: Boolean,
            default: false,
        },

        verificationExpiresAt: {
            type: Date,
            default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
        },

        storageUsed: {
            type: Number,
            default: 0,
            min: 0,
        },

        storageLimit: {
            type: Number,
            default: 5 * 1024 * 1024 * 1024, // 5 GB
        },
    },
    {
        timestamps: true,
    }
);

// Unverified fake accounts 24 hours me auto-delete ho jayenge
userSchema.index({ verificationExpiresAt: 1 }, { expireAfterSeconds: 0 });

const User = mongoose.model("User", userSchema);

export default User;