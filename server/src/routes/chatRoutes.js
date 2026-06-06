import express from "express";
import { askDoubt, getChatMessages } from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.route("/:subjectId").get(getChatMessages).post(askDoubt);

export default router;
