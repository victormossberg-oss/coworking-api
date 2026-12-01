import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { requireAuth } from "./middleware/authMiddleware.js";
import { requireAdmin } from "./middleware/adminMiddleware.js";
import roomRoutes from "./routes/roomRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use("/", authRoutes);
app.use("/rooms", roomRoutes);

// Första route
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

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});