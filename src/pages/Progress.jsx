import { useMemo } from "react";
import { BookOpenCheck, CheckCircle2, Clock3, ListTodo, Target } from "lucide-react";
import StatCard from "../components/StatCard.jsx";
import { useApp } from "../context/AppContext.jsx";
import { getLastSevenDays, toDateKey } from "../utils/dateUtils.js";

export default function Progress() {
  const { tasks, sessions } = useApp();
  const completedTasks = tasks.filter((task) => task.status === "completed");
  const pendingTasks = tasks.filter((task) => task.status === "pending");
  const completionRate = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const completedSessions = sessions.filter((session) => session.status === "completed");
  const totalStudyMinutes = completedSessions.reduce((total, session) => total + Number(session.duration || 0), 0);
  const week = getLastSevenDays();

  const weeklyCounts = useMemo(() => week.map(({ key }) => completedTasks.filter(
    (task) => task.completedAt && toDateKey(new Date(task.completedAt)) === key,
  ).length), [completedTasks, week]);

  const weeklyStudyMinutes = completedSessions.reduce((total, session) => {
    if (!session.completedAt) return total;
    const completionDay = toDateKey(new Date(session.completedAt));
    return week.some((day) => day.key === completionDay) ? total + Number(session.duration || 0) : total;
  }, 0);

  const maximum = Math.max(1, ...weeklyCounts);
  const hours = Math.floor(totalStudyMinutes / 60);
  const remainingMinutes = totalStudyMinutes % 60;

  return (
    <div className="page-content">
      <div className="page-intro-row">
        <div>
          <p className="eyebrow-label">THE EFFORT YOU PUT IN</p>
          <h2>Progress, at your pace.</h2>
          <p className="page-description">A clear look at the work you&apos;ve saved and completed.</p>
        </div>
        <div className="completion-ring" style={{ "--completion": `${completionRate}%` }}>
          <span><b>{completionRate}%</b><small>complete</small></span>
        </div>
      </div>

      <div className="stats-grid progress-stats-grid">
        <StatCard label="Tasks created" value={tasks.length} detail="All time" icon={ListTodo} tone="navy" />
        <StatCard label="Tasks completed" value={completedTasks.length} detail={pendingTasks.length ? `${pendingTasks.length} still in progress` : "Nothing pending"} icon={CheckCircle2} tone="teal" />
        <StatCard label="Study sessions" value={completedSessions.length} detail="Completed sessions" icon={BookOpenCheck} tone="orange" />
        <StatCard label="Study time" value={hours ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`} detail="Completed sessions, all time" icon={Clock3} tone="rose" />
      </div>

      <div className="progress-content-grid">
        <section className="panel analytics-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">LAST 7 DAYS</span>
              <h2>Tasks completed</h2>
            </div>
            <span className="panel-icon"><Target size={17} /></span>
          </div>
          <div className="weekly-chart progress-chart" role="img" aria-label="Completed tasks by day during the last seven days">
            {week.map((day, index) => (
              <div className="chart-column" key={day.key}>
                <span className="chart-value">{weeklyCounts[index] || 0}</span>
                <div className="chart-track">
                  <span
                    className={`chart-bar${day.key === toDateKey() ? " chart-bar-today" : ""}`}
                    style={{ height: `${Math.max(4, (weeklyCounts[index] / maximum) * 100)}%` }}
                    title={`${weeklyCounts[index]} completed tasks`}
                  />
                </div>
                <span className={`chart-day${day.key === toDateKey() ? " chart-day-today" : ""}`}>{day.label}</span>
              </div>
            ))}
          </div>
          <p className="chart-caption">Based on completion dates saved with each task.</p>
        </section>

        <section className="panel study-time-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">FOCUSED TIME</span>
              <h2>Study time</h2>
            </div>
            <span className="panel-icon"><Clock3 size={17} /></span>
          </div>
          <div className="study-time-total">
            <b>{weeklyStudyMinutes}</b>
            <span>minutes studied this week</span>
          </div>
          <div className="study-time-track">
            <span style={{ width: `${Math.min(100, weeklyStudyMinutes / 300 * 100)}%` }} />
          </div>
          <div className="study-time-footer">
            <span>{completedSessions.length} completed {completedSessions.length === 1 ? "session" : "sessions"}</span>
            <span>{totalStudyMinutes} minutes total</span>
          </div>
          <p className="study-time-note">Your time is calculated from completed study sessions.</p>
        </section>
      </div>

      {!tasks.length && !sessions.length && (
        <p className="analytics-empty-note">Create tasks or plan study sessions to see your progress take shape.</p>
      )}
    </div>
  );
}
