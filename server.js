import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { requireAuth } from "./middleware/authMiddleware.js";
import { requireAdmin } from "./middleware/adminMiddleware.js";
import roomRoutes from "./routes/roomRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import { createServer } from "http";
import { Server } from "socket.io";
import { connectRedis } from "./config/redis.js";
import userRoutes from "./routes/userRoutes.js";
import loggerMiddleware from "./middleware/loggerMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import cors from "cors";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});
const PORT = process.env.PORT || 3000;


// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());
app.use(express.json());
app.use(loggerMiddleware);
app.use("/", authRoutes);
app.use("/rooms", roomRoutes);
app.use("/bookings", bookingRoutes);
app.set("io", io);
app.use("/users", userRoutes);

//  Routes
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Coworking API!"
    });
});

app.get("/profile", requireAuth, (req, res) => {
    res.json({
        message: "You are authenticated!",
        user: req.user
    });
});

app.get("/admin", requireAuth, requireAdmin, (req, res) => {
    res.json({
        message: "Welcome Admin!",
        user: req.user
    });
});

// Central felhantering – ska ligga sist
app.use(errorMiddleware);

const startServer = async () => {
    try {
        await connectDB();
        await connectRedis();

        httpServer.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();

io.on("connection", (socket) => {
    console.log("A client connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("A client disconnected:", socket.id);
    });
});