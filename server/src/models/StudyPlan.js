import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    type: { type: String, enum: ["YouTube", "Article", "Search", "Other"], default: "Search" },
    url: { type: String, default: "" }
  },
  { _id: false }
);

const planTopicSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    parentTopic: { type: String, default: "" },
    confidence: { type: String, enum: ["Weak", "Medium", "Strong"], default: "Medium" },
    studyGoal: { type: String, default: "" },
    tasks: [{ type: String }],
    resources: [resourceSchema],
    estimatedMinutes: { type: Number, default: 45 }
  },
  { _id: false }
);

const planDaySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    focus: { type: String, default: "" },
    topics: [mongoose.Schema.Types.Mixed]
  },
  { _id: false }
);

const studyPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
    examDate: { type: Date, required: true },
    plan: [planDaySchema]
  },
  { timestamps: true }
);

export default mongoose.model("StudyPlan", studyPlanSchema);
