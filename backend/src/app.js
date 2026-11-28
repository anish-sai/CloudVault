import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { config } from "./config/config.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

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

app.use("/api/auth", authRoutes);

export default app;