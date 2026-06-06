import express from "express";
import { createStudyPlan, getStudyPlan, replanStudyPlan } from "../controllers/planController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.route("/:subjectId").get(getStudyPlan).post(createStudyPlan);
router.post("/:subjectId/replan", replanStudyPlan);

export default router;
