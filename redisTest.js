import { redisClient, connectRedis } from "./config/redis.js";

const testRedis = async () => {
    await connectRedis();

    await redisClient.set("test", "Redis fungerar!");

    const result = await redisClient.get("test");

    console.log("Result from Redis:", result);

    await redisClient.quit();
};

testRedis();