import fs from "fs/promises";
import Subject from "../models/Subject.js";
import TopicConfidence from "../models/TopicConfidence.js";
import StudyPlan from "../models/StudyPlan.js";
import DailyProgress from "../models/DailyProgress.js";
import ChatMessage from "../models/ChatMessage.js";
import { readPdfText } from "../services/pdfService.js";
import { extractTopicsFromPdf } from "../services/geminiService.js";

export const createSubjectFromPdf = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      res.status(400);
      throw new Error("Subject name is required");
    }

    if (!req.files?.length) {
      res.status(400);
      throw new Error("At least one PDF file is required");
    }

    const pdfs = await Promise.all(
      req.files.map(async (file) => ({
        originalName: file.originalname,
        path: file.path,
        text: await readPdfText(file.path)
      }))
    );

    const pdfText = pdfs.map((pdf) => `Document: ${pdf.originalName}\n${pdf.text}`).join("\n\n");
    if (!pdfText) {
      res.status(400);
      throw new Error("Could not read text from these PDFs");
    }

    const extracted = await extractTopicsFromPdf(pdfText);
    const subject = await Subject.create({
      userId: req.user._id,
      name,
      pdfPath: pdfs[0]?.path,
      pdfs,
      pdfText,
      extractedTopics: extracted.topics || []
    });

    res.status(201).json({ subject });
  } catch (error) {
    next(error);
  }
};

export const getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ subjects });
  } catch (error) {
    next(error);
  }
};

export const getSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.subjectId, userId: req.user._id });

    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    const confidences = await TopicConfidence.find({ userId: req.user._id, subjectId: subject._id });
    const plan = await StudyPlan.findOne({ userId: req.user._id, subjectId: subject._id }).sort({ updatedAt: -1 });

    res.json({ subject, confidences, plan });
  } catch (error) {
    next(error);
  }
};

export const saveConfidences = async (req, res, next) => {
  try {
    const { ratings } = req.body;
    const subject = await Subject.findOne({ _id: req.params.subjectId, userId: req.user._id });

    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    if (!Array.isArray(ratings)) {
      res.status(400);
      throw new Error("Ratings must be an array");
    }

    const updates = await Promise.all(
      ratings.map((rating) =>
        TopicConfidence.findOneAndUpdate(
          { userId: req.user._id, subjectId: subject._id, topic: rating.topic },
          { confidence: rating.confidence },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        )
      )
    );

    res.json({ confidences: updates });
  } catch (error) {
    next(error);
  }
};

export const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.subjectId, userId: req.user._id });

    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    await Promise.all([
      TopicConfidence.deleteMany({ userId: req.user._id, subjectId: subject._id }),
      StudyPlan.deleteMany({ userId: req.user._id, subjectId: subject._id }),
      DailyProgress.deleteMany({ userId: req.user._id, subjectId: subject._id }),
      ChatMessage.deleteMany({ userId: req.user._id, subjectId: subject._id }),
      Subject.deleteOne({ _id: subject._id })
    ]);

    const paths = subject.pdfs?.length ? subject.pdfs.map((pdf) => pdf.path) : [subject.pdfPath].filter(Boolean);
    await Promise.all(paths.map((filePath) => fs.unlink(filePath).catch(() => {})));

    res.json({ message: "Subject, plan, progress, and chat context deleted" });
  } catch (error) {
    next(error);
  }
};
