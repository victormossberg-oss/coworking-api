import Room from "../models/Room.js";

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
        const rooms = await Room.find();

        res.status(200).json({
            count: rooms.length,
            rooms
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch rooms",
            error: error.message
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
};