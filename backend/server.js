import app from "./src/app.js";
import mongoose from "mongoose";

import { config } from "./src/config/config.js";
import { connectDB } from "./src/config/db.js";
import { connectRedis, redisClient } from "./src/config/redis.js";

const startServer = async () => {
    try {
        await connectDB();
        await connectRedis();

        const server = app.listen(config.PORT, () => {
            console.log(`CloudVault running on port ${config.PORT}`);
        });

        const shutdown = async () => {
            console.log("Graceful shutdown started...");

            server.close(async () => {
                try {
                    await mongoose.disconnect();

                    if (redisClient.isOpen) {
                        await redisClient.quit();
                    }

                    console.log("All connections closed.");
                    process.exit(0);
                } catch (error) {
                    console.error("Shutdown error:", error);
                    process.exit(1);
                }
            });
        };

        process.once("SIGINT", shutdown);
        process.once("SIGTERM", shutdown);

    } catch (error) {
        console.error("Startup failed:", error);
        process.exit(1);
    }
};

startServer();