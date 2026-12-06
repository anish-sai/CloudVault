
import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        folder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Folder",
            default: null,
            index: true,
        },

        status: {
            type: String,
            enum: ["active", "deleting"],
            default: "active",
            index: true,
        },

        originalName: {
            type: String,
            required: true,
        },

        publicId: {
            type: String,
            required: true,
            unique: true,
        },

        assetId: {
            type: String,
        },

        secureUrl: {
            type: String,
            required: true,
        },

        resourceType: {
            type: String,
            enum: ["image", "video"],
            required: true,
        },

        format: {
            type: String,
            required: true,
        },

        mimeType: {
            type: String,
            required: true,
        },

        size: {
            type: Number,
            required: true,
        },

        width: Number,

        height: Number,

        duration: Number,
    },
    {
        timestamps: true,
    }
);

// Compound indexes for common media queries

// User's media sorted by upload date
mediaSchema.index({
    owner: 1,
    createdAt: -1,
});

// User's images/videos sorted by upload date
mediaSchema.index({
    owner: 1,
    resourceType: 1,
    createdAt: -1,
});

// User's media inside a particular folder
mediaSchema.index({
    owner: 1,
    folder: 1,
    createdAt: -1,
});

// User's media sorted by file size
mediaSchema.index({
    owner: 1,
    size: -1,
});

mediaSchema.index({
    owner: 1,
    size: 1,
});

const Media = mongoose.model("Media", mediaSchema);

export default Media;
