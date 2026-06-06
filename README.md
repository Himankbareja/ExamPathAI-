# ExamPath AI

ExamPath AI is a full-stack MERN app for personalized exam preparation. Students upload professor PDF notes, Gemini extracts topics, students mark confidence levels, and the app generates an adaptive day-by-day study plan with progress tracking and course-aware doubt chat.

## Stack

- React, React Router, Axios, Chart.js
- Node.js, Express.js, Multer
- MongoDB with Mongoose
- JWT authentication
- Google Gemini API

## Features

- Register and login with JWT
- Protected API routes for all study data
- Multi-PDF upload and text extraction per subject
- Gemini topic and precise subtopic extraction
- Weak, Medium, Strong confidence mapping
- AI study plan generation from confidence ratings and exam date
- Detailed planner items with goals, tasks, estimated minutes, and YouTube/article search links
- Daily checklist with Done, Skipped, and Needs More Time statuses
- Doubt chat scoped to relevant chunks from the selected subject PDFs
- Progress dashboard with a Chart.js bar chart
- Adaptive replanning from today onward
- Delete a subject to remove its plan, progress, confidence ratings, chat context, and uploaded PDF

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create environment files:

```bash
cp .env.example server/.env
```

3. Edit `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/exampath-ai
JWT_SECRET=replace-with-a-long-random-secret
GEMINI_API_KEY=your-google-gemini-api-key
PORT=5001
CLIENT_URL=http://localhost:5173
```

4. Start MongoDB locally or point `MONGO_URI` to MongoDB Atlas.

5. Run the app:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173` and the backend runs at `http://localhost:5001`.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/subjects`
- `POST /api/subjects`
- `GET /api/subjects/:subjectId`
- `PUT /api/subjects/:subjectId/confidence`
- `DELETE /api/subjects/:subjectId`
- `GET /api/plans/:subjectId`
- `POST /api/plans/:subjectId`
- `POST /api/plans/:subjectId/replan`
- `GET /api/progress/:subjectId/today`
- `POST /api/progress/:subjectId`
- `GET /api/progress/:subjectId/dashboard`
- `GET /api/chat/:subjectId`
- `POST /api/chat/:subjectId`

Only register and login are public. All other routes require `Authorization: Bearer <token>`.

## Notes

Gemini responses are parsed as JSON for topic extraction and plan generation. If the model returns fenced JSON, the backend strips the fence before parsing. Uploaded PDFs are stored in `server/uploads/`, while parsed PDF text is saved on the subject so doubt chat can keep context for that exam until the subject is deleted.

The doubt chat uses lightweight local chunk retrieval to send the most relevant parts of the PDFs to Gemini instead of dumping every PDF into each question. Planner resource links are generated as search URLs for the exact subtopic so the app does not invent fake direct video or article links.
