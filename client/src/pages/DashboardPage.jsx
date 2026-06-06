import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileUp, Loader2, Trash2 } from "lucide-react";
import Layout from "../components/Layout.jsx";
import Message from "../components/Message.jsx";
import api from "../api/client.js";

export default function DashboardPage() {
  const [subjects, setSubjects] = useState([]);
  const [name, setName] = useState("");
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSubjects = async () => {
    const { data } = await api.get("/subjects");
    setSubjects(data.subjects);
  };

  useEffect(() => {
    loadSubjects().catch((err) => setError(err.message));
  }, []);

  const upload = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      pdfs.forEach((pdf) => formData.append("pdfs", pdf));
      await api.post("/subjects", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setName("");
      setPdfs([]);
      event.target.reset();
      setSuccess("PDF processed and topics extracted.");
      await loadSubjects();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteSubject = async (subjectId) => {
    if (!window.confirm("Delete this subject, plan, progress, and chat context?")) return;
    await api.delete(`/subjects/${subjectId}`);
    await loadSubjects();
  };

  return (
    <Layout>
      <div className="page-grid">
        <section className="panel upload-panel">
          <div>
            <p className="eyebrow">Start a subject</p>
            <h1>Upload professor notes</h1>
            <p className="muted">Gemini extracts topics and subtopics from the PDF, then your confidence ratings shape the plan.</p>
          </div>
          <Message error={error} success={success} />
          <form onSubmit={upload} className="stack">
            <label>
              Subject name
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Data Structures" required />
            </label>
            <label>
              Professor PDFs
              <input type="file" accept="application/pdf" multiple onChange={(event) => setPdfs(Array.from(event.target.files))} required />
            </label>
            {pdfs.length > 0 && <p className="muted compact">{pdfs.length} PDF{pdfs.length > 1 ? "s" : ""} selected</p>}
            <button className="primary-button" disabled={loading}>
              {loading ? <Loader2 className="spin" size={18} /> : <FileUp size={18} />}
              {loading ? "Extracting topics..." : "Upload PDF"}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Your plans</p>
              <h2>Subjects</h2>
            </div>
            <span className="count-pill">{subjects.length}</span>
          </div>
          <div className="subject-list">
            {subjects.map((subject) => (
              <article className="subject-row" key={subject._id}>
                <Link to={`/subjects/${subject._id}`}>
                  <strong>{subject.name}</strong>
                  <span>{subject.extractedTopics.length} topics extracted</span>
                </Link>
                <button className="icon-button danger" onClick={() => deleteSubject(subject._id)} title="Delete plan and context" aria-label="Delete plan and context">
                  <Trash2 size={17} />
                </button>
              </article>
            ))}
            {!subjects.length && <p className="muted">No subjects yet.</p>}
          </div>
        </section>
      </div>
    </Layout>
  );
}
