import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  CircleCheck,
  CircleDashed,
  Clock3,
  ListTodo,
  Plus,
} from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import StatCard from "../components/StatCard.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { formatDate, formatDateTime, getGreeting, getLastSevenDays, toDateKey } from "../utils/dateUtils.js";

export default function Dashboard({
  tasks,
  sessions,
  displayName,
  onNavigate,
  onAddTask,
  onToggleTask,
}) {
  const today = toDateKey();
  const completedTasks = tasks.filter((task) => task.status === "completed");
  const pendingTasks = tasks.filter((task) => task.status === "pending");
  const overdueTasks = pendingTasks.filter((task) => task.dueDate && task.dueDate < today);
  const todaysSessions = sessions.filter((session) => session.date === today);
  const todaysTasks = tasks
    .filter((task) => task.dueDate === today)
    .sort((a, b) => Number(a.status === "completed") - Number(b.status === "completed"));
  const upcomingDeadlines = pendingTasks
    .filter((task) => task.dueDate && task.dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);
  const completionRate = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const week = getLastSevenDays();
  const weeklyCounts = week.map(({ key }) => completedTasks.filter(
    (task) => task.completedAt && toDateKey(new Date(task.completedAt)) === key,
  ).length);
  const maxWeeklyCount = Math.max(1, ...weeklyCounts);

  const recentActivity = [
    ...tasks.map((task) => ({
      id: `task-${task.id}`,
      title: task.status === "completed" ? `Completed “${task.title}”` : `Added “${task.title}”`,
      date: task.updatedAt || task.createdAt,
      icon: task.status === "completed" ? CircleCheck : ListTodo,
      tone: task.status === "completed" ? "activity-teal" : "activity-blue",
    })),
    ...sessions.map((session) => ({
      id: `session-${session.id}`,
      title: session.status === "completed"
        ? `Finished ${session.subject} study session`
        : `Planned ${session.subject}: ${session.topic}`,
      date: session.completedAt || session.createdAt,
      icon: BookOpenCheck,
      tone: "activity-orange",
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="page-content dashboard-page">
      <div className="welcome-row">
        <div>
          <p className="eyebrow-label">{formatDate(new Date(), { weekday: "long", month: "long", day: "numeric" })}</p>
          <h2>{getGreeting()}, {displayName} <span aria-hidden="true">✦</span></h2>
          <p className="welcome-subtitle">A little progress today adds up to a lot over time.</p>
        </div>
        <button className="button button-primary" type="button" onClick={onAddTask}>
          <Plus size={16} /> Add a task
        </button>
      </div>

      <div className="stats-grid">
        <StatCard label="Total tasks" value={tasks.length} detail="Across all subjects" icon={ListTodo} tone="navy" />
        <StatCard label="Completed" value={completedTasks.length} detail={`${completionRate}% of all tasks`} icon={CircleCheck} tone="teal" />
        <StatCard label="Pending" value={pendingTasks.length} detail="Ready for your focus" icon={CircleDashed} tone="orange" />
        <StatCard label="Overdue" value={overdueTasks.length} detail={overdueTasks.length ? "Needs a quick review" : "You're on track"} icon={AlertCircle} tone="rose" />
      </div>

      <div className="dashboard-main-grid">
        <section className="panel today-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">STAY ON TRACK</span>
              <h2>Today&apos;s tasks</h2>
            </div>
            <button className="text-button" type="button" onClick={() => onNavigate("tasks")}>
              All tasks <ArrowRight size={14} />
            </button>
          </div>
          {todaysTasks.length ? (
            <div className="task-list task-list-dashboard">
              {todaysTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  compact
                  onToggle={onToggleTask}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CircleCheck}
              title="Your day is clear"
              description="No tasks are due today. Add a task when something comes up."
              action={<button className="text-button" type="button" onClick={() => onNavigate("tasks")}>Open My Tasks <ArrowRight size={14} /></button>}
            />
          )}
        </section>

        <section className="panel progress-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">YOUR MOMENTUM</span>
              <h2>Weekly productivity</h2>
            </div>
            <span className="panel-icon"><CalendarClock size={17} /></span>
          </div>
          <div className="weekly-chart" role="img" aria-label="Completed tasks by day for the last seven days">
            {week.map((day, index) => (
              <div className="chart-column" key={day.key}>
                <span className="chart-value">{weeklyCounts[index] || ""}</span>
                <div className="chart-track">
                  <span
                    className={`chart-bar${day.key === today ? " chart-bar-today" : ""}`}
                    style={{ height: `${Math.max(4, (weeklyCounts[index] / maxWeeklyCount) * 100)}%` }}
                    title={`${weeklyCounts[index]} completed tasks`}
                  />
                </div>
                <span className={`chart-day${day.key === today ? " chart-day-today" : ""}`}>{day.label}</span>
              </div>
            ))}
          </div>
          <div className="chart-footer">
            <span><i className="legend-dot" /> Tasks completed</span>
            <button className="text-button" type="button" onClick={() => onNavigate("progress")}>
              View progress <ArrowRight size={14} />
            </button>
          </div>
        </section>
      </div>

      <div className="dashboard-bottom-grid">
        <section className="panel deadline-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">COMING UP</span>
              <h2>Upcoming deadlines</h2>
            </div>
            <button className="text-button" type="button" onClick={() => onNavigate("calendar")}>
              Calendar <ArrowRight size={14} />
            </button>
          </div>
          {upcomingDeadlines.length ? (
            <div className="deadline-list">
              {upcomingDeadlines.map((task) => (
                <button className="deadline-row" type="button" key={task.id} onClick={() => onNavigate("tasks")}>
                  <span className="deadline-date">
                    <b>{formatDate(task.dueDate, { day: "2-digit" })}</b>
                    <small>{formatDate(task.dueDate, { month: "short" })}</small>
                  </span>
                  <span className="deadline-info">
                    <b>{task.title}</b>
                    <small>{task.subject || "General"} · {task.priority} priority</small>
                  </span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          ) : (
            <EmptyState icon={CalendarClock} title="No deadlines ahead" description="Tasks with due dates will show up here." />
          )}
        </section>

        <section className="panel sessions-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">MAKE TIME TO LEARN</span>
              <h2>Study sessions today</h2>
            </div>
            <button className="icon-button panel-icon-button" type="button" aria-label="Open Study Planner" onClick={() => onNavigate("planner")}>
              <Clock3 size={17} />
            </button>
          </div>
          <div className="today-session-count">
            <span className="session-count">{todaysSessions.length}</span>
            <span>scheduled {todaysSessions.length === 1 ? "session" : "sessions"} today</span>
          </div>
          {todaysSessions.length ? (
            <div className="today-session-list">
              {todaysSessions.map((session) => (
                <div className="today-session-row" key={session.id}>
                  <span className={`session-status-mark ${session.status === "completed" ? "session-done" : ""}`} />
                  <span><b>{session.subject}</b><small>{session.topic}</small></span>
                  <time>{session.startTime}</time>
                </div>
              ))}
            </div>
          ) : (
            <button className="text-button session-empty-link" type="button" onClick={() => onNavigate("planner")}>
              Plan a study session <ArrowRight size={14} />
            </button>
          )}
        </section>
      </div>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <span className="panel-kicker">YOUR WORKSPACE</span>
            <h2>Recent activity</h2>
          </div>
        </div>
        {recentActivity.length ? (
          <div className="activity-list">
            {recentActivity.map(({ id, title, date, icon: Icon, tone }) => (
              <div className="activity-row" key={id}>
                <span className={`activity-icon ${tone}`}><Icon size={15} /></span>
                <b>{title}</b>
                <time>{formatDateTime(date)}</time>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={ListTodo} title="Your activity will appear here" description="Add a task or plan a study session to get started." />
        )}
      </section>
    </div>
  );
}
