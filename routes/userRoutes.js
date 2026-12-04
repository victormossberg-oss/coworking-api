import express from "express";
import { getUsers } from "../controllers/userController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/", requireAuth, requireAdmin, getUsers);

export default router;