import Subject from "../models/Subject.js";
import TopicConfidence from "../models/TopicConfidence.js";
import StudyPlan from "../models/StudyPlan.js";
import DailyProgress from "../models/DailyProgress.js";
import { generateAdaptivePlan, generateStudyPlan } from "../services/geminiService.js";
import { normalizePlan, topicLabel } from "../utils/plan.js";

const toDateKey = (date = new Date()) => date.toISOString().slice(0, 10);
const daysBetween = (from, to) => Math.max(1, Math.ceil((new Date(to) - new Date(from)) / 86400000));

export const createStudyPlan = async (req, res, next) => {
  try {
    const { examDate } = req.body;
    const subject = await Subject.findOne({ _id: req.params.subjectId, userId: req.user._id });

    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    if (!examDate) {
      res.status(400);
      throw new Error("Exam date is required");
    }

    const confidences = await TopicConfidence.find({ userId: req.user._id, subjectId: subject._id });
    const confidenceMap = new Map(confidences.map((item) => [item.topic, item.confidence]));
    const topicsWithConfidence = subject.extractedTopics.map((topic) => ({
      title: topic.title,
      subtopics: topic.subtopics,
      confidence: confidenceMap.get(topic.title) || "Medium"
    }));

    const daysAway = daysBetween(new Date(), examDate);
    const generated = await generateStudyPlan({ topicsWithConfidence, examDate, daysAway });
    const normalizedPlan = normalizePlan(generated.plan || []);

    const plan = await StudyPlan.findOneAndUpdate(
      { userId: req.user._id, subjectId: subject._id },
      { examDate, plan: normalizedPlan },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ plan });
  } catch (error) {
    next(error);
  }
};

export const getStudyPlan = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ userId: req.user._id, subjectId: req.params.subjectId }).sort({ updatedAt: -1 });
    if (!plan) {
      res.status(404);
      throw new Error("Study plan not found");
    }

    res.json({ plan });
  } catch (error) {
    next(error);
  }
};

export const replanStudyPlan = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.subjectId, userId: req.user._id });
    const currentPlan = await StudyPlan.findOne({ userId: req.user._id, subjectId: req.params.subjectId });

    if (!subject || !currentPlan) {
      res.status(404);
      throw new Error("Subject or study plan not found");
    }

    const progress = await DailyProgress.find({ userId: req.user._id, subjectId: subject._id });
    const doneTopics = new Set(progress.filter((item) => item.status === "Done").map((item) => item.topic));
    const remainingTopics = currentPlan.plan
      .flatMap((day) => day.topics)
      .filter((topic) => !doneTopics.has(topic.id || topicLabel(topic)))
      .map((topic) => ({
        id: topic.id,
        title: topicLabel(topic),
        parentTopic: topic.parentTopic,
        confidence: topic.confidence,
        studyGoal: topic.studyGoal,
        tasks: topic.tasks,
        resources: topic.resources
      }));
    const daysLeft = daysBetween(new Date(), currentPlan.examDate);
    const generated = await generateAdaptivePlan({
      remainingTopics,
      daysLeft,
      progress,
      today: toDateKey()
    });

    currentPlan.plan = normalizePlan(generated.plan || []);
    await currentPlan.save();

    res.json({ plan: currentPlan });
  } catch (error) {
    next(error);
  }
};
