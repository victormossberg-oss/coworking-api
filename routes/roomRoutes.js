import express from "express";
import { createRoom, getRooms, updateRoom, deleteRoom } from "../controllers/roomController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.post("/", requireAuth, requireAdmin, createRoom); //Kräver admin
router.get("/", requireAuth, getRooms); // Kräver bara att användaren är inloggad
router.put("/:id", requireAuth, requireAdmin, updateRoom);
router.delete("/:id", requireAuth, requireAdmin, deleteRoom);

export default router;