import User from "../models/User.js";
import { redisClient } from "../config/redis.js";
import Booking from "../models/Booking.js";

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

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Hitta användaren
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Förhindra att admin tar bort sitt eget konto
        if (user._id.toString() === req.user.id) {
            return res.status(400).json({
                message: "You cannot delete your own account"
            });
        }

        // Ta bort användarens bokningar
        await Booking.deleteMany({ userId: id });

        // Ta bort användaren
        await User.findByIdAndDelete(id);

        // Rensa Redis-cachen
        await redisClient.del("users");

        res.json({
            message: "User deleted successfully",
            deletedUser: user.username
        });

    } catch (error) {
        console.error("Delete user error:", error);

        res.status(500).json({
            message: "Failed to delete user"
        });
    }
};