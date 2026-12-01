import mongoose from "mongoose";

const folderSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50,
        },

        nameLower: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Same user cannot create duplicate folder names
folderSchema.index(
    { owner: 1, nameLower: 1 },
    { unique: true }
);

const Folder = mongoose.model("Folder", folderSchema);

export default Folder;