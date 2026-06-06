import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Message from "../components/Message.jsx";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = isRegister ? form : { email: form.email, password: form.password };
      await (isRegister ? register(payload) : login(payload));
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">Personal exam prep</p>
          <h1>ExamPath AI</h1>
          <p className="muted">Turn professor PDFs into focused plans, daily checklists, and course-aware doubt solving.</p>
        </div>
        <form onSubmit={submit} className="form-card">
          <h2>{isRegister ? "Create account" : "Welcome back"}</h2>
          <Message error={error} />
          {isRegister && (
            <label>
              Name
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label>
            Password
            <input type="password" minLength={6} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          </label>
          <button className="primary-button" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Register" : "Login"}
          </button>
          <p className="muted center">
            {isRegister ? "Already have an account?" : "Need an account?"}{" "}
            <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Login" : "Register"}</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
