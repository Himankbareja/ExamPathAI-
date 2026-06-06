import DailyProgress from "../models/DailyProgress.js";
import StudyPlan from "../models/StudyPlan.js";
import { topicLabel } from "../utils/plan.js";

const todayKey = () => new Date().toISOString().slice(0, 10);

export const getTodayChecklist = async (req, res, next) => {
  try {
    const date = req.query.date || todayKey();
    const plan = await StudyPlan.findOne({ userId: req.user._id, subjectId: req.params.subjectId });
    if (!plan) {
      res.status(404);
      throw new Error("Study plan not found");
    }

    const day = plan.plan.find((item) => item.date === date) || { date, topics: [] };
    const progress = await DailyProgress.find({ userId: req.user._id, subjectId: req.params.subjectId, date });

    res.json({ date, topics: day.topics, progress });
  } catch (error) {
    next(error);
  }
};

export const saveProgress = async (req, res, next) => {
  try {
    const { date, topic, status } = req.body;

    if (!date || !topic || !status) {
      res.status(400);
      throw new Error("Date, topic, and status are required");
    }

    const progress = await DailyProgress.findOneAndUpdate(
      { userId: req.user._id, subjectId: req.params.subjectId, date, topic },
      { status },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ progress });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ userId: req.user._id, subjectId: req.params.subjectId });
    if (!plan) {
      res.status(404);
      throw new Error("Study plan not found");
    }

    const progress = await DailyProgress.find({ userId: req.user._id, subjectId: req.params.subjectId });
    const plannedTopics = plan.plan.flatMap((day) => day.topics);
    const completed = new Set(progress.filter((item) => item.status === "Done").map((item) => item.topic));
    const skipped = progress.filter((item) => item.status === "Skipped").length;
    const needsMoreTime = progress.filter((item) => item.status === "NeedsMoreTime").length;
    const daysRemaining = Math.max(0, Math.ceil((new Date(plan.examDate) - new Date()) / 86400000));

    res.json({
      totalTopics: plannedTopics.length,
      completedTopics: completed.size,
      remainingTopics: Math.max(0, plannedTopics.length - completed.size),
      skipped,
      needsMoreTime,
      daysRemaining,
      plannedTopics: plannedTopics.map((topic) => ({ id: topic.id || topicLabel(topic), title: topicLabel(topic) }))
    });
  } catch (error) {
    next(error);
  }
};
