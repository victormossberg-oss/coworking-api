import User from "../models/User.js";
import { redisClient } from "../config/redis.js";

export const getUsers = async (req, res) => {
    try {
        // Kontrollera om användarna finns i Redis
        const cachedUsers = await redisClient.get("users");

        if (cachedUsers) {
            console.log("Users fetched from Redis");

            return res.json(JSON.parse(cachedUsers));
        }

        // Om de inte finns i Redis, hämta från MongoDB
        console.log("Users fetched from MongoDB");

        const users = await User.find().select("-password");

        const result = {
            count: users.length,
            users
        };

        // Spara resultatet i Redis i 60 sekunder
        await redisClient.set("users", JSON.stringify(result), {
            EX: 60
        });

        res.json(result);

    } catch (error) {
        console.error("Get users error:", error);

        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
};