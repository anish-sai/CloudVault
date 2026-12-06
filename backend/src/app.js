import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { config } from "./config/config.js";
import authRoutes from "./routes/auth.routes.js";
import mediaRoutes from "./routes/media.routes.js";
import folderRoutes from "./routes/folder.routes.js";
import userRoutes from "./routes/user.routes.js"
import { apiLimiter } from "./middlewares/rateLimit.middleware.js";

const app = express();

// Security headers
app.use(helmet());

app.use(
    cors({
        origin: config.CLIENT_URL,
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Must be registered before routes
app.use(cookieParser());


app.use("/api", apiLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/user", userRoutes);


app.use((err, req, res, next) => {
    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
            success: false,
            message: "File size cannot exceed 50 MB",
        });
    }

    if (err.message === "Unsupported file type") {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }

    console.error(err);

    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
});

export default app;