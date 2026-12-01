import express from "express";
import {
    createBooking,
    getBookings,
    updateBooking,
    deleteBooking
} from "../controllers/bookingController.js";

import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", requireAuth, createBooking);
router.get("/", requireAuth, getBookings);
router.put("/:id", requireAuth, updateBooking);
router.delete("/:id", requireAuth, deleteBooking);

export default router;