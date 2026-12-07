import express from "express";
import { getUsers, deleteUser } from "../controllers/userController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/adminMiddleware.js";

const router = express.Router();


router.get("/", requireAuth, requireAdmin, getUsers);
router.delete("/:id", requireAuth, requireAdmin, deleteUser);

export default router;