import { useMemo, useState } from "react";
import { BookOpen, CalendarDays, CheckCircle2, Clock3, ListTodo } from "lucide-react";
import CalendarView from "../components/CalendarView.jsx";
import EmptyState from "../components/EmptyState.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { useApp } from "../context/AppContext.jsx";
import { formatDate, formatTime, toDateKey } from "../utils/dateUtils.js";

export default function Calendar({ onNavigate }) {
  const { tasks, sessions, toggleTask } = useApp();
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(toDateKey());

  const selectedTasks = useMemo(() => tasks.filter((task) => task.dueDate === selectedDate), [selectedDate, tasks]);
  const selectedSessions = useMemo(
    () => sessions.filter((session) => session.date === selectedDate)
      .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [selectedDate, sessions],
  );

  function changeMonth(amount) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  function selectDate(key) {
    setSelectedDate(key);
    const [year, monthNumber] = key.split("-").map(Number);
    const selectedMonth = new Date(year, monthNumber - 1, 1);
    if (selectedMonth.getMonth() !== month.getMonth() || selectedMonth.getFullYear() !== month.getFullYear()) {
      setMonth(selectedMonth);
    }
  }

  return (
    <div className="page-content">
      <div className="page-intro-row calendar-page-intro">
        <div>
          <p className="eyebrow-label">YOUR MONTH, AT A GLANCE</p>
          <h2>Make plans that fit your life.</h2>
          <p className="page-description">Choose a day to see its real deadlines and scheduled sessions.</p>
        </div>
        <button className="button button-outline" type="button" onClick={() => onNavigate("planner")}>
          <BookOpen size={16} /> Plan study time
        </button>
      </div>

      <div className="calendar-layout">
        <CalendarView
          month={month}
          selectedDate={selectedDate}
          tasks={tasks}
          sessions={sessions}
          onMonthChange={changeMonth}
          onSelectDate={selectDate}
        />
        <aside className="calendar-agenda panel">
          <div className="agenda-date">
            <span className="panel-kicker">DAY AGENDA</span>
            <h2>{formatDate(selectedDate, { weekday: "long", month: "long", day: "numeric" })}</h2>
            <p>{selectedTasks.length + selectedSessions.length} {selectedTasks.length + selectedSessions.length === 1 ? "item" : "items"} on your schedule</p>
          </div>

          <div className="agenda-section">
            <div className="agenda-section-heading">
              <span><ListTodo size={15} /> Task deadlines</span>
              <b>{selectedTasks.length}</b>
            </div>
            {selectedTasks.length ? (
              <div className="agenda-task-list">
                {selectedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    compact
                    onToggle={toggleTask}
                  />
                ))}
              </div>
            ) : (
              <p className="agenda-empty">No task deadlines on this day.</p>
            )}
          </div>

          <div className="agenda-section">
            <div className="agenda-section-heading">
              <span><BookOpen size={15} /> Study sessions</span>
              <b>{selectedSessions.length}</b>
            </div>
            {selectedSessions.length ? (
              <div className="agenda-session-list">
                {selectedSessions.map((session) => (
                  <div className="agenda-session" key={session.id}>
                    <span className={`agenda-session-dot${session.status === "completed" ? " done" : ""}`} />
                    <span>
                      <b>{session.topic}</b>
                      <small>{session.subject} · {formatTime(session.startTime)} · {session.duration} min</small>
                      {session.status === "completed" && <small className="agenda-completed"><CheckCircle2 size={12} /> Completed</small>}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="agenda-empty">No study sessions planned for this day.</p>
            )}
          </div>

          {selectedTasks.length + selectedSessions.length === 0 && (
            <EmptyState
              icon={CalendarDays}
              title="A little breathing room"
              description="Add a deadline or plan a session whenever you need one."
            />
          )}
          <p className="calendar-data-note"><Clock3 size={13} /> Only your saved tasks and sessions appear here.</p>
        </aside>
      </div>
    </div>
  );
}
