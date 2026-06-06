import mongoose from "mongoose";

const topicConfidenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
    topic: { type: String, required: true },
    confidence: { type: String, enum: ["Weak", "Medium", "Strong"], required: true }
  },
  { timestamps: true }
);

topicConfidenceSchema.index({ userId: 1, subjectId: 1, topic: 1 }, { unique: true });

export default mongoose.model("TopicConfidence", topicConfidenceSchema);
