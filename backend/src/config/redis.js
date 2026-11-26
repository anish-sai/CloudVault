import { createClient } from "redis";
import { config } from "./config.js";

export const redisClient = createClient({
  url: config.REDIS_URL,
});

redisClient.on("error", (error) => {
  console.error("Redis error:", error.message);
});

export const connectRedis = async () => {
  try {
    await redisClient.connect();

    console.log("Redis connected successfully");
  } catch (error) {
    console.error("Redis connection failed:", error.message);

    throw error;
  }
};