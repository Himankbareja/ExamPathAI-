import { GoogleGenerativeAI } from "@google/generative-ai";
import { extractJson } from "../utils/json.js";

const getModel = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is required to use AI features");
  }

  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY).getGenerativeModel({
    model: "gemini-2.5-flash"
  });
};

const generateText = async (prompt) => {
  const result = await getModel().generateContent(prompt);
  return result.response.text();
};

export const extractTopicsFromPdf = async (pdfText) => {
  const prompt = `You are an expert academic syllabus analyst. Read the course material from one or more professor PDFs and extract the actual examinable structure.

Return ONLY valid JSON in this exact shape:
{
  "topics": [
    {
      "title": "Main topic",
      "subtopics": [
        {
          "title": "Specific subtopic or concept",
          "focus": "What the student must understand or practice",
          "resources": [
            {
              "label": "YouTube search: specific query",
              "type": "YouTube",
              "url": "https://www.youtube.com/results?search_query=specific+query"
            },
            {
              "label": "Article search: specific query",
              "type": "Article",
              "url": "https://www.google.com/search?q=specific+query+tutorial+article"
            }
          ]
        }
      ]
    }
  ]
}

Rules:
- Do not invent topics outside the PDFs.
- Prefer precise subtopics over broad chapter headings.
- Include formulas, algorithms, definitions, diagrams, examples, proofs, and problem types when present.
- Resource URLs should be search URLs for the exact concept, not fake specific video/article URLs.
- Keep titles short and student-friendly.

PDF content:
${pdfText}`;
  const text = await generateText(prompt);
  return extractJson(text, { topics: [] });
};

export const generateStudyPlan = async ({ topicsWithConfidence, examDate, daysAway }) => {
  const prompt = `You are a senior exam preparation coach. Build a practical day-by-day plan for a student whose exam is ${daysAway} days away.

Return ONLY valid JSON in this exact shape:
{
  "plan": [
    {
      "date": "YYYY-MM-DD",
      "focus": "Short theme for the day",
      "topics": [
        {
          "title": "Specific subtopic to study",
          "parentTopic": "Main topic",
          "confidence": "Weak|Medium|Strong",
          "studyGoal": "Concrete outcome for this session",
          "tasks": ["Read/learn exact concept", "Practice exact problem type", "Revise exact definition/formula"],
          "resources": [
            {"label": "YouTube search: exact concept", "type": "YouTube", "url": "https://www.youtube.com/results?search_query=exact+concept"},
            {"label": "Article search: exact concept", "type": "Article", "url": "https://www.google.com/search?q=exact+concept+tutorial+article"}
          ],
          "estimatedMinutes": 45
        }
      ]
    }
  ]
}

Planning rules:
- Use subtopics and focus points, not only main headings.
- Weak topics get deeper sessions, practice tasks, and more repeats.
- Medium topics get targeted practice and revision.
- Strong topics get shorter recall/revision sessions.
- Keep each day realistic: 2-5 study items max unless there are very few days.
- Include at least one practice or active-recall task in every study item.
- Resource URLs must be search URLs for the exact subtopic; do not fabricate direct video/article links.

Exam date: ${examDate}
Topics with confidence:
${JSON.stringify(topicsWithConfidence, null, 2)}`;
  const text = await generateText(prompt);
  return extractJson(text, { plan: [] });
};

export const answerDoubt = async ({ context, question, recentMessages }) => {
  const prompt = `You are a course-specific tutor. Answer using only the provided course context and the recent chat history.

Formatting rules:
- Use clear markdown formatting for readability.
- Use **bold** for important terms and concepts.
- Use LaTeX math notation: inline math with $...$ (e.g., $x^2 + y^2 = z^2$) and display math with $$...$$ for equations on their own line.
- Use \`code\` for technical terms, variable names, and formulas.
- Use numbered lists (1. 2. 3.) for steps or procedures.
- Use bullet points (-) for lists of items.
- Use > for blockquotes to highlight important notes.
- Use # for section headers when needed for long answers.
- If the course context does not contain the answer, say that clearly and suggest what to review in the uploaded PDFs.

Course context:
${context}

Recent chat history:
${JSON.stringify(recentMessages, null, 2)}

Student question:
${question}

Answer clearly and concisely with proper formatting and mathematical notation where appropriate.`;
  return generateText(prompt);
};

export const generateAdaptivePlan = async ({ remainingTopics, daysLeft, progress, today }) => {
  const prompt = `The student has fallen behind. Regenerate a realistic plan from today using only unfinished study items.

Return ONLY valid JSON in this exact shape:
{
  "plan": [
    {
      "date": "YYYY-MM-DD",
      "focus": "Short theme for the day",
      "topics": [
        {
          "title": "Specific subtopic to study",
          "parentTopic": "Main topic",
          "confidence": "Weak|Medium|Strong",
          "studyGoal": "Concrete outcome for this session",
          "tasks": ["Actionable task"],
          "resources": [
            {"label": "YouTube search: exact concept", "type": "YouTube", "url": "https://www.youtube.com/results?search_query=exact+concept"},
            {"label": "Article search: exact concept", "type": "Article", "url": "https://www.google.com/search?q=exact+concept+tutorial+article"}
          ],
          "estimatedMinutes": 45
        }
      ]
    }
  ]
}

Rules:
- Today is ${today}.
- Days left until exam: ${daysLeft}.
- Prioritize skipped and NeedsMoreTime items.
- Keep days realistic and specific.
- Do not output broad headings when subtopic-level items are available.

Remaining study items:
${JSON.stringify(remainingTopics, null, 2)}

Current progress:
${JSON.stringify(progress, null, 2)}`;
  const text = await generateText(prompt);
  return extractJson(text, { plan: [] });
};
