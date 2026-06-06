import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    type: { type: String, enum: ["YouTube", "Article", "Search", "Other"], default: "Search" },
    url: { type: String, default: "" }
  },
  { _id: false }
);

const subtopicSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    focus: { type: String, default: "" },
    resources: [resourceSchema]
  },
  { _id: false }
);

const topicSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtopics: [mongoose.Schema.Types.Mixed]
  },
  { _id: false }
);

const pdfSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    path: { type: String, required: true },
    text: { type: String, default: "" }
  },
  { _id: false }
);

const subjectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    pdfPath: { type: String },
    pdfs: [pdfSchema],
    pdfText: { type: String, default: "" },
    extractedTopics: [topicSchema]
  },
  { timestamps: true }
);

export default mongoose.model("Subject", subjectSchema);
