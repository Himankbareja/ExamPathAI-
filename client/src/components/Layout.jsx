import { BookOpenCheck, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="ExamPath AI home">
          <BookOpenCheck size={24} />
          <span>ExamPath AI</span>
        </Link>
        <div className="topbar-actions">
          <span>{user?.name}</span>
          <button className="icon-button" onClick={logout} title="Log out" aria-label="Log out">
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
