import mongoose from "mongoose";

const dailyProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
    date: { type: String, required: true },
    topic: { type: String, required: true },
    status: { type: String, enum: ["Done", "Skipped", "NeedsMoreTime"], required: true }
  },
  { timestamps: true }
);

dailyProgressSchema.index({ userId: 1, subjectId: 1, date: 1, topic: 1 }, { unique: true });

export default mongoose.model("DailyProgress", dailyProgressSchema);
