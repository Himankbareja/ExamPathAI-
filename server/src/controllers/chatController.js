import Subject from "../models/Subject.js";
import ChatMessage from "../models/ChatMessage.js";
import { answerDoubt } from "../services/geminiService.js";
import { getRelevantContext } from "../services/contextService.js";

export const getChatMessages = async (req, res, next) => {
  try {
    const messages = await ChatMessage.find({ userId: req.user._id, subjectId: req.params.subjectId }).sort({ timestamp: 1 });
    res.json({ messages });
  } catch (error) {
    next(error);
  }
};

export const askDoubt = async (req, res, next) => {
  try {
    const { question } = req.body;
    const subject = await Subject.findOne({ _id: req.params.subjectId, userId: req.user._id });

    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    if (!question) {
      res.status(400);
      throw new Error("Question is required");
    }

    const recentMessages = await ChatMessage.find({ userId: req.user._id, subjectId: subject._id }).sort({ timestamp: -1 }).limit(8);
    const context = getRelevantContext(subject.pdfText, question);
    const answer = await answerDoubt({ context, question, recentMessages: recentMessages.reverse() });
    const message = await ChatMessage.create({ userId: req.user._id, subjectId: subject._id, question, answer });

    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
};
