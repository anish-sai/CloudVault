import multer from "multer";

// Store uploaded files temporarily in memory
const storage = multer.memoryStorage();

// Accept only supported image and video types
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/webm",
        "video/quicktime",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(
            new Error("Unsupported file type"),
            false
        );
    }

    cb(null, true);
};

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50 MB
        files: 1,
    },
});