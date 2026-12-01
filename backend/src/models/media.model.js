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

const Media = mongoose.model("Media", mediaSchema);

export default Media;