import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import { BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from "chart.js";
import { BookOpen, CalendarDays, CheckCircle2, ExternalLink, Layers, Loader2, MessageSquareText, RefreshCw, Send, Trash2 } from "lucide-react";
import Layout from "../components/Layout.jsx";
import Message from "../components/Message.jsx";
import ChatMessage from "../components/ChatMessage.jsx";
import api from "../api/client.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const confidenceLevels = ["Weak", "Medium", "Strong"];
const statusOptions = ["Done", "Skipped", "NeedsMoreTime"];
const tabs = [
  { id: "today", label: "Today", icon: CheckCircle2 },
  { id: "plan", label: "Planner", icon: CalendarDays },
  { id: "topics", label: "Topics", icon: Layers },
  { id: "progress", label: "Progress", icon: BookOpen }
];

const today = () => new Date().toISOString().slice(0, 10);
const topicKey = (topic) => (typeof topic === "string" ? topic : topic?.id || topic?.title || "Study item");
const topicTitle = (topic) => (typeof topic === "string" ? topic : topic?.title || "Study item");
const subtopicTitle = (subtopic) => (typeof subtopic === "string" ? subtopic : subtopic?.title || "");

function ChatPanel({ messages, question, setQuestion, askQuestion, busy }) {
  return (
    <aside className="panel chat-panel prominent-chat">
      <div className="section-heading compact-heading">
        <div>
          <p className="eyebrow">Tutor</p>
          <h2>Doubt chat</h2>
        </div>
        <MessageSquareText size={22} />
      </div>
      <div className="chat-log">
        {messages.map((message) => (
          <div key={message._id}>
            <ChatMessage role="user" content={message.question} />
            <ChatMessage role="ai" content={message.answer} />
          </div>
        ))}
        {!messages.length && <p className="muted">Ask anything from the uploaded PDFs. The answer uses relevant PDF chunks and this subject's chat history.</p>}
      </div>
      <form className="chat-form" onSubmit={askQuestion}>
        <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a doubt..." required />
        <button className="icon-button filled" disabled={busy === "chat"} title="Send" aria-label="Send">
          {busy === "chat" ? <Loader2 className="spin" size={17} /> : <Send size={17} />}
        </button>
      </form>
    </aside>
  );
}

function StudyItem({ item, status, onStatus }) {
  const resources = Array.isArray(item.resources) ? item.resources : [];

  return (
    <article className="study-item">
      <div className="study-item-main">
        <div>
          <div className="item-meta">
            {item.parentTopic && <span>{item.parentTopic}</span>}
            <span>{item.confidence || "Medium"}</span>
            <span>{item.estimatedMinutes || 45} min</span>
          </div>
          <h3>{topicTitle(item)}</h3>
          {item.studyGoal && <p className="muted">{item.studyGoal}</p>}
        </div>
        {onStatus && (
          <select value={status || ""} onChange={(event) => onStatus(topicKey(item), event.target.value)}>
            <option value="" disabled>Status</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        )}
      </div>
      {Array.isArray(item.tasks) && item.tasks.length > 0 && (
        <ul className="task-list">
          {item.tasks.map((task) => (
            <li key={task}>{task}</li>
          ))}
        </ul>
      )}
      {resources.length > 0 && (
        <div className="resource-row">
          {resources.map((resource) => (
            <a href={resource.url} target="_blank" rel="noreferrer" key={`${resource.label}-${resource.url}`}>
              {resource.type || "Resource"} <ExternalLink size={14} />
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

export default function SubjectPage() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [subject, setSubject] = useState(null);
  const [ratings, setRatings] = useState({});
  const [plan, setPlan] = useState(null);
  const [examDate, setExamDate] = useState("");
  const [checklist, setChecklist] = useState({ date: today(), topics: [], progress: [] });
  const [dashboard, setDashboard] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [activeTab, setActiveTab] = useState("today");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState("");

  const progressMap = useMemo(() => new Map(checklist.progress.map((item) => [item.topic, item.status])), [checklist.progress]);
  const pdfCount = subject?.pdfs?.length || (subject?.pdfPath ? 1 : 0);

  const loadSubject = async () => {
    const { data } = await api.get(`/subjects/${subjectId}`);
    setSubject(data.subject);
    setPlan(data.plan);
    setExamDate(data.plan?.examDate?.slice(0, 10) || "");
    setRatings(Object.fromEntries(data.confidences.map((item) => [item.topic, item.confidence])));
  };

  const loadChecklist = async () => {
    try {
      const { data } = await api.get(`/progress/${subjectId}/today`);
      setChecklist(data);
    } catch {
      setChecklist({ date: today(), topics: [], progress: [] });
    }
  };

  const loadDashboard = async () => {
    try {
      const { data } = await api.get(`/progress/${subjectId}/dashboard`);
      setDashboard(data);
    } catch {
      setDashboard(null);
    }
  };

  const loadMessages = async () => {
    const { data } = await api.get(`/chat/${subjectId}`);
    setMessages(data.messages);
  };

  const refreshAll = async () => {
    await Promise.all([loadSubject(), loadChecklist(), loadDashboard(), loadMessages()]);
  };

  useEffect(() => {
    refreshAll().catch((err) => setError(err.message));
  }, [subjectId]);

  const saveRatings = async () => {
    setBusy("ratings");
    setError("");
    try {
      const payload = subject.extractedTopics.map((topic) => ({
        topic: topic.title,
        confidence: ratings[topic.title] || "Medium"
      }));
      await api.put(`/subjects/${subjectId}/confidence`, { ratings: payload });
      setSuccess("Confidence ratings saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const generatePlan = async () => {
    setBusy("plan");
    setError("");
    try {
      const payload = subject.extractedTopics.map((topic) => ({
        topic: topic.title,
        confidence: ratings[topic.title] || "Medium"
      }));
      await api.put(`/subjects/${subjectId}/confidence`, { ratings: payload });
      const { data } = await api.post(`/plans/${subjectId}`, { examDate });
      setPlan(data.plan);
      setActiveTab("today");
      await Promise.all([loadChecklist(), loadDashboard()]);
      setSuccess("Detailed study plan generated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const saveProgress = async (topic, status) => {
    await api.post(`/progress/${subjectId}`, { date: checklist.date, topic, status });
    await Promise.all([loadChecklist(), loadDashboard()]);
  };

  const askQuestion = async (event) => {
    event.preventDefault();
    setBusy("chat");
    setError("");
    try {
      const { data } = await api.post(`/chat/${subjectId}`, { question });
      setMessages((current) => [...current, data.message]);
      setQuestion("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const replan = async () => {
    setBusy("replan");
    setError("");
    try {
      const { data } = await api.post(`/plans/${subjectId}/replan`);
      setPlan(data.plan);
      setActiveTab("today");
      await Promise.all([loadChecklist(), loadDashboard()]);
      setSuccess("Plan regenerated from today.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const deleteSubject = async () => {
    if (!window.confirm("Delete this subject, plan, progress, and chat context?")) return;
    await api.delete(`/subjects/${subjectId}`);
    navigate("/");
  };

  const barData = dashboard
    ? {
        labels: ["Done", "Remaining", "Skipped", "Needs More Time"],
        datasets: [
          {
            label: "Study items",
            data: [dashboard.completedTopics, dashboard.remainingTopics, dashboard.skipped, dashboard.needsMoreTime],
            backgroundColor: ["#10b981", "#f59e0b", "#ef4444", "#3b82f6"]
          }
        ]
      }
    : null;

  if (!subject) {
    return (
      <Layout>
        <div className="loading-line"><Loader2 className="spin" /> Loading subject...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="subject-header">
        <div>
          <p className="eyebrow">Subject workspace</p>
          <h1>{subject.name}</h1>
          <p className="muted compact">{pdfCount} PDF{pdfCount === 1 ? "" : "s"} uploaded • {subject.extractedTopics.length} topics extracted</p>
        </div>
        <button className="secondary-button danger" onClick={deleteSubject}>
          <Trash2 size={17} /> Delete
        </button>
      </div>
      <Message error={error} success={success} />

      <div className="action-strip">
        <label>
          Exam date
          <input type="date" min={today()} value={examDate} onChange={(event) => setExamDate(event.target.value)} />
        </label>
        <button className="primary-button" onClick={generatePlan} disabled={!examDate || busy === "plan"}>
          {busy === "plan" ? <Loader2 className="spin" size={18} /> : <CalendarDays size={18} />} Generate detailed plan
        </button>
        <button className="secondary-button" onClick={replan} disabled={!plan || busy === "replan"}>
          {busy === "replan" ? <Loader2 className="spin" size={17} /> : <RefreshCw size={17} />} Replan
        </button>
        {dashboard && <span className="days-left inline">{dashboard.daysRemaining} days left</span>}
      </div>

      <div className="subject-layout">
        <section className="planner-panel">
          <nav className="tabbar" aria-label="Subject sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button className={activeTab === tab.id ? "active" : ""} onClick={() => setActiveTab(tab.id)} key={tab.id}>
                  <Icon size={17} /> {tab.label}
                </button>
              );
            })}
          </nav>

          {activeTab === "today" && (
            <div className="panel tab-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Today</p>
                  <h2>{checklist.date}</h2>
                </div>
                <span className="count-pill">{checklist.topics.length}</span>
              </div>
              <div className="study-list">
                {checklist.topics.map((topic) => (
                  <StudyItem key={topicKey(topic)} item={topic} status={progressMap.get(topicKey(topic))} onStatus={saveProgress} />
                ))}
                {!checklist.topics.length && <p className="muted">No study items scheduled for today. Generate a plan or replan from current progress.</p>}
              </div>
            </div>
          )}

          {activeTab === "plan" && (
            <div className="panel tab-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Planner</p>
                  <h2>Day-by-day schedule</h2>
                </div>
              </div>
              <div className="plan-list detailed-plan">
                {plan?.plan?.map((day) => (
                  <article className="plan-day-card" key={day.date}>
                    <div className="plan-day-header">
                      <strong>{day.date}</strong>
                      {day.focus && <span>{day.focus}</span>}
                    </div>
                    <div className="study-list">
                      {day.topics.map((item) => (
                        <StudyItem key={topicKey(item)} item={item} />
                      ))}
                    </div>
                  </article>
                ))}
                {!plan?.plan?.length && <p className="muted">Generate a plan after saving confidence ratings.</p>}
              </div>
            </div>
          )}

          {activeTab === "topics" && (
            <div className="panel tab-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Confidence</p>
                  <h2>Topics and subtopics</h2>
                </div>
                <button className="secondary-button no-margin" onClick={saveRatings} disabled={busy === "ratings"}>
                  {busy === "ratings" ? <Loader2 className="spin" size={16} /> : null} Save ratings
                </button>
              </div>
              <div className="topic-table">
                {subject.extractedTopics.map((topic) => (
                  <div className="topic-row rich-topic" key={topic.title}>
                    <div>
                      <strong>{topic.title}</strong>
                      <div className="subtopic-pills">
                        {topic.subtopics?.map((subtopic) => (
                          <span key={subtopicTitle(subtopic)}>{subtopicTitle(subtopic)}</span>
                        ))}
                      </div>
                    </div>
                    <select value={ratings[topic.title] || "Medium"} onChange={(event) => setRatings({ ...ratings, [topic.title]: event.target.value })}>
                      {confidenceLevels.map((level) => (
                        <option key={level}>{level}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "progress" && (
            <div className="panel tab-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Progress</p>
                  <h2>Completion dashboard</h2>
                </div>
              </div>
              {barData ? (
                <div className="bar-wrap">
                  <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }} />
                </div>
              ) : (
                <p className="muted">Progress appears after a plan is generated.</p>
              )}
            </div>
          )}
        </section>

        <ChatPanel messages={messages} question={question} setQuestion={setQuestion} askQuestion={askQuestion} busy={busy} />
      </div>
    </Layout>
  );
}
