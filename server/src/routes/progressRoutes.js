import express from "express";
import { getDashboard, getTodayChecklist, saveProgress } from "../controllers/progressController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/:subjectId/today", getTodayChecklist);
router.post("/:subjectId", saveProgress);
router.get("/:subjectId/dashboard", getDashboard);

export default router;
