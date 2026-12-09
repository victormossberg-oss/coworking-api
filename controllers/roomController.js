import Room from "../models/Room.js";
import { redisClient } from "../config/redis.js";

//SKAPA NYTT RUM

export const createRoom = async (req, res) => {
    try {
        const { name, capacity, type } = req.body;

        // Kontrollera att alla fält finns
        if (!name || !capacity || !type) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Skapa rummet i databasen
        const room = await Room.create({
            name,
            capacity,
            type
        });
        // Rensa rumscachen
        await redisClient.del("rooms");

        res.status(201).json({
            message: "Room created successfully",
            room
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create room",
            error: error.message
        });
    }
};

//HÄMTA ALLA RUM


export const getRooms = async (req, res) => {
    try {
        // Kontrollera om rummen finns i Redis
        const cachedRooms = await redisClient.get("rooms");

        if (cachedRooms) {
            console.log("Rooms fetched from Redis");

            return res.status(200).json(JSON.parse(cachedRooms));
        }

        // Hämta rummen från MongoDB
        console.log("Rooms fetched from MongoDB");

        const rooms = await Room.find();

        const result = {
            count: rooms.length,
            rooms
        };

        // Spara resultatet i Redis i 60 sekunder
        await redisClient.set("rooms", JSON.stringify(result), {
            EX: 60
        });

        res.status(200).json(result);

    } catch (error) {
        console.error("Get rooms error:", error);

        res.status(500).json({
            message: "Failed to fetch rooms"
        });
    }
};


//UPPDATERA RUM

export const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, capacity, type } = req.body;

        const room = await Room.findByIdAndUpdate(
            id,
            { name, capacity, type },
            {
                new: true,
                runValidators: true
            }
        );

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }
        // Rensa rumscachen
        await redisClient.del("rooms");

        res.status(200).json({
            message: "Room updated successfully",
            room
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update room",
            error: error.message
        });
    }
};

//TA BORT RUM

export const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;

        const room = await Room.findByIdAndDelete(id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json({
            message: "Room deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete room",
            error: error.message
        });
    }
    await redisClient.del("rooms");
};