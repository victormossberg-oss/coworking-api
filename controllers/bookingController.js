import Booking from "../models/Booking.js";
import Room from "../models/Room.js";


export const createBooking = async (req, res) => {
    const io = req.app.get("io");
    try {
        const { roomId, startTime, endTime } = req.body;

        // Kontrollera att alla fält finns
        if (!roomId || !startTime || !endTime) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Kontrollera att start- och sluttid är giltiga
        const start = new Date(startTime);
        const end = new Date(endTime);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                message: "Invalid date"
            });
        }

        if (end <= start) {
            return res.status(400).json({
                message: "End time must be after start time"
            });
        }

        // Kontrollera att rummet finns
        const room = await Room.findById(roomId);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        // Kontrollera om rummet redan är bokat under perioden
        const existingBooking = await Booking.findOne({
            roomId,
            startTime: { $lt: end },
            endTime: { $gt: start }
        });

        if (existingBooking) {
            return res.status(409).json({
                message: "Room is already booked during this time"
            });
        }

        // Skapa bokningen
        const booking = await Booking.create({
            roomId,
            userId: req.user.id,
            startTime: start,
            endTime: end
        });

        io.emit("bookingCreated", {
            message: "En ny bokning har skapats!",
            bookingId: booking._id
        });

        res.status(201).json({
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create booking",
            error: error.message
        });
    }
};

//VISA BOKNINGAR

export const getBookings = async (req, res) => {
    try {
        let bookings;

        if (req.user.role === "Admin") {
            // Admin får se alla bokningar
            bookings = await Booking.find()
                .populate("roomId", "name capacity type")
                .populate("userId", "username");
        } else {
            // User får bara se sina egna bokningar
            bookings = await Booking.find({
                userId: req.user.id
            }).populate("roomId", "name capacity type");
        }

        res.status(200).json({
            count: bookings.length,
            bookings
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch bookings",
            error: error.message
        });
    }
};

//ÄNDRA BOKNING

export const updateBooking = async (req, res) => {
    const io = req.app.get("io");
    try {
        const { id } = req.params;
        const { roomId, startTime, endTime } = req.body;

        // Hitta bokningen
        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        // Kontrollera att användaren äger bokningen eller är Admin
        if (
            booking.userId.toString() !== req.user.id &&
            req.user.role !== "Admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to update this booking"
            });
        }

        // Använd befintliga värden om något fält inte skickas med
        const newRoomId = roomId || booking.roomId;
        const newStartTime = startTime
            ? new Date(startTime)
            : booking.startTime;
        const newEndTime = endTime
            ? new Date(endTime)
            : booking.endTime;

        // Kontrollera datum
        if (
            isNaN(newStartTime.getTime()) ||
            isNaN(newEndTime.getTime())
        ) {
            return res.status(400).json({
                message: "Invalid date"
            });
        }

        if (newEndTime <= newStartTime) {
            return res.status(400).json({
                message: "End time must be after start time"
            });
        }

        // Kontrollera att det nya rummet finns
        const room = await Room.findById(newRoomId);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        // Kontrollera dubbelbokningar, men exkludera den egna bokningen
        const conflictingBooking = await Booking.findOne({
            _id: { $ne: id },
            roomId: newRoomId,
            startTime: { $lt: newEndTime },
            endTime: { $gt: newStartTime }
        });

        if (conflictingBooking) {
            return res.status(409).json({
                message: "Room is already booked during this time"
            });
        }

        // Uppdatera bokningen
        booking.roomId = newRoomId;
        booking.startTime = newStartTime;
        booking.endTime = newEndTime;

        await booking.save();

        io.emit("bookingUpdated", {
            message: "En bokning har uppdaterats!",
            bookingId: booking._id
        });

        res.status(200).json({
            message: "Booking updated successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update booking",
            error: error.message
        });
    }
};

//TA BORT BOKNING

export const deleteBooking = async (req, res) => {
    const io = req.app.get("io");
    try {
        const { id } = req.params;

        // Hitta bokningen
        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        // Kontrollera ägarskap eller Admin
        if (
            booking.userId.toString() !== req.user.id &&
            req.user.role !== "Admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to delete this booking"
            });
        }

        // Ta bort bokningen
        await Booking.findByIdAndDelete(id);

        // Skicka realtidsnotis
        io.emit("bookingDeleted", {
            message: "En bokning har tagits bort!",
            bookingId: booking._id
        });

        res.status(200).json({
            message: "Booking deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete booking",
            error: error.message
        });
    }
};