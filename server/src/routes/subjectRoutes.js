import express from "express";
import { createSubjectFromPdf, deleteSubject, getSubject, getSubjects, saveConfidences } from "../controllers/subjectController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadPdf } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);
router.route("/").get(getSubjects).post(uploadPdf.array("pdfs", 8), createSubjectFromPdf);
router.route("/:subjectId").get(getSubject).delete(deleteSubject);
router.put("/:subjectId/confidence", saveConfidences);

export default router;
