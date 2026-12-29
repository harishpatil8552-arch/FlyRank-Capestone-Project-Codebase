import { useMemo, useState } from "react";
import { Bell, Menu, Search, Settings, X } from "lucide-react";
import { formatDate, toDateKey } from "../utils/dateUtils.js";

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "S";
}

export default function Navbar({
  title,
  searchQuery,
  onSearch,
  onMenuClick,
  onOpenSettings,
  tasks,
  sessions,
  displayName,
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const today = toDateKey();
  const reminders = useMemo(() => {
    const taskReminders = tasks
      .filter((task) => task.status === "pending" && task.dueDate && task.dueDate >= today)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 3)
      .map((task) => ({
        id: `task-${task.id}`,
        title: task.title,
        detail: task.dueDate === today
          ? "Due today"
          : `Due ${formatDate(task.dueDate, { month: "short", day: "numeric" })}`,
      }));
    const sessionReminders = sessions
      .filter((session) => session.status === "planned" && session.date >= today)
      .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
      .slice(0, 2)
      .map((session) => ({
        id: `session-${session.id}`,
        title: `${session.subject}: ${session.topic}`,
        detail: session.date === today
          ? `Today · ${session.startTime}`
          : formatDate(session.date, { month: "short", day: "numeric" }),
      }));
    return [...taskReminders, ...sessionReminders].slice(0, 4);
  }, [sessions, tasks, today]);

  const overdueCount = tasks.filter(
    (task) => task.status === "pending" && task.dueDate && task.dueDate < today,
  ).length;

  return (
    <header className="topbar">
      <div className="topbar-leading">
        <button
          className="mobile-menu-button"
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
        >
          <Menu size={20} />
        </button>
        <div>
          <p className="topbar-kicker">STUDYFLOW / WORKSPACE</p>
          <h1 className="page-title">{title}</h1>
        </div>
      </div>

      <div className="topbar-actions">
        <label className="global-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search tasks or notes..."
            aria-label="Search tasks or notes"
          />
          {searchQuery && (
            <button type="button" aria-label="Clear search" onClick={() => onSearch("")}>
              <X size={14} />
            </button>
          )}
        </label>

        <span className="topbar-date">
          {formatDate(new Date(), { weekday: "short", month: "short", day: "numeric" })}
        </span>

        <div className="notification-wrap">
          <button
            className={`icon-button notification-button${notificationsOpen ? " is-active" : ""}`}
            type="button"
            aria-label={`Study reminders${overdueCount ? `, ${overdueCount} overdue tasks` : ""}`}
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
          >
            <Bell size={18} strokeWidth={1.8} />
            {overdueCount > 0 && <span className="notification-count">{overdueCount}</span>}
          </button>
          {notificationsOpen && (
            <div className="notification-popover">
              <div className="popover-heading">
                <div>
                  <b>Study reminders</b>
                  <small>From your tasks and plan</small>
                </div>
                <button
                  className="popover-close"
                  type="button"
                  aria-label="Close reminders"
                  onClick={() => setNotificationsOpen(false)}
                >
                  <X size={15} />
                </button>
              </div>
              {reminders.length === 0 ? (
                <p className="popover-empty">Nothing coming up. Enjoy the breathing room.</p>
              ) : reminders.map((reminder) => (
                <div className="popover-item" key={reminder.id}>
                  <span className="popover-dot" />
                  <span>
                    <b>{reminder.title}</b>
                    <small>{reminder.detail}</small>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button className="profile-button" type="button" onClick={onOpenSettings}>
          <span className="profile-avatar">{getInitials(displayName)}</span>
          <span className="profile-name">{displayName}</span>
          <Settings size={14} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
