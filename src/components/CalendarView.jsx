import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate, getMonthGrid, toDateKey } from "../utils/dateUtils.js";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarView({
  month,
  selectedDate,
  tasks,
  sessions,
  onMonthChange,
  onSelectDate,
}) {
  const today = toDateKey();
  const days = getMonthGrid(month);
  const monthLabel = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(month);

  return (
    <section className="calendar-panel panel">
      <div className="calendar-heading">
        <div>
          <h2>{monthLabel}</h2>
          <p>Deadlines and study sessions from your workspace</p>
        </div>
        <div className="calendar-controls">
          <button type="button" aria-label="Previous month" onClick={() => onMonthChange(-1)}>
            <ChevronLeft size={17} />
          </button>
          <button type="button" className="today-button" onClick={() => onSelectDate(today)}>
            Today
          </button>
          <button type="button" aria-label="Next month" onClick={() => onMonthChange(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className="calendar-grid" role="grid" aria-label={monthLabel}>
        {weekdays.map((day) => (
          <div className="calendar-weekday" role="columnheader" key={day}>{day}</div>
        ))}
        {days.map((date) => {
          const key = toDateKey(date);
          const inMonth = date.getMonth() === month.getMonth();
          const dayTasks = tasks.filter((task) => task.dueDate === key);
          const daySessions = sessions.filter((session) => session.date === key);
          return (
            <button
              className={[
                "calendar-day",
                inMonth ? "" : "outside-month",
                key === today ? "is-today" : "",
                key === selectedDate ? "is-selected" : "",
              ].filter(Boolean).join(" ")}
              type="button"
              role="gridcell"
              aria-label={`${formatDate(key, { weekday: "long", month: "long", day: "numeric" })}, ${dayTasks.length} task deadlines, ${daySessions.length} study sessions`}
              aria-pressed={key === selectedDate}
              key={key}
              onClick={() => onSelectDate(key)}
            >
              <span className="calendar-day-number">{date.getDate()}</span>
              <span className="calendar-event-dots" aria-hidden="true">
                {dayTasks.length > 0 && <i className="event-dot event-task" />}
                {daySessions.length > 0 && <i className="event-dot event-session" />}
              </span>
            </button>
          );
        })}
      </div>
      <div className="calendar-legend">
        <span><i className="event-dot event-task" /> Task deadline</span>
        <span><i className="event-dot event-session" /> Study session</span>
      </div>
    </section>
  );
}
