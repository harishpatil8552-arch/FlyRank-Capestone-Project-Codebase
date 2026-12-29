import {
  BarChart3,
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  NotebookPen,
  Settings,
  SquareCheckBig,
} from "lucide-react";

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "tasks", label: "My Tasks", icon: SquareCheckBig },
  { id: "planner", label: "Study Planner", icon: BookOpen },
  { id: "notes", label: "Notes", icon: NotebookPen },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "progress", label: "Progress", icon: BarChart3 },
];

export default function Sidebar({ activePage, onNavigate, onHome, mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}
      <aside className={`sidebar${mobileOpen ? " sidebar-open" : ""}`}>
        <button
          className="sidebar-brand"
          type="button"
          aria-label="Open StudyFlow home"
          onClick={onHome}
        >
          <img src="/assets/studyflow-mark.svg" alt="" />
          <span>
            <b>StudyFlow</b>
            <small>STUDENT SPACE</small>
          </span>
        </button>

        <p className="sidebar-section-label">WORKSPACE</p>
        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              className={`sidebar-link${activePage === id ? " active" : ""}`}
              type="button"
              key={id}
              aria-current={activePage === id ? "page" : undefined}
              onClick={() => onNavigate(id)}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-spark" aria-hidden="true">✦</span>
            <b>Small steps, steady progress.</b>
            <p>Your study space is yours. Keep it simple and keep going.</p>
          </div>
          <button
            className={`sidebar-link settings-link${activePage === "settings" ? " active" : ""}`}
            type="button"
            aria-current={activePage === "settings" ? "page" : undefined}
            onClick={() => onNavigate("settings")}
          >
            <Settings size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>Settings</span>
          </button>
          <div className="sidebar-footnote">
            <span className="sidebar-status-dot" />
            Your data stays on this device
          </div>
        </div>
      </aside>
    </>
  );
}
