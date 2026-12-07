import { createClient } from "redis";

const redisClient = createClient({
    url: "redis://localhost:6379"
});

redisClient.on("error", (error) => {
    console.error("Redis error:", error);
});

const connectRedis = async () => {
    try {
        await redisClient.connect();
        console.log("Redis connected successfully!");
    } catch (error) {
        console.error("Redis connection failed:", error.message);
        throw error;
    }
};

export { redisClient, connectRedis };