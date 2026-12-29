import { useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";
import { useApp } from "../context/AppContext.jsx";
import { formatDate, formatTime, toDateKey } from "../utils/dateUtils.js";

function SessionForm({ session, onCancel, onSave }) {
  const [subject, setSubject] = useState(session?.subject ?? "");
  const [topic, setTopic] = useState(session?.topic ?? "");
  const [date, setDate] = useState(session?.date ?? toDateKey());
  const [startTime, setStartTime] = useState(session?.startTime ?? "16:00");
  const [duration, setDuration] = useState(String(session?.duration ?? 45));
  const [description, setDescription] = useState(session?.description ?? "");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!subject.trim() || !topic.trim() || !date || !startTime) {
      setError("Add a subject, topic, date, and start time.");
      return;
    }
    const minutes = Number(duration);
    if (!Number.isFinite(minutes) || minutes < 15 || minutes > 480) {
      setError("Session duration must be between 15 minutes and 8 hours.");
      return;
    }
    onSave({
      subject: subject.trim(),
      topic: topic.trim(),
      date,
      startTime,
      duration: minutes,
      description: description.trim(),
    });
  }

  return (
    <form className="app-form" onSubmit={submit}>
      <div className="form-grid">
        <label className="field">
          <span>Subject <b>*</b></span>
          <input autoFocus value={subject} onChange={(event) => { setSubject(event.target.value); setError(""); }} placeholder="e.g. Chemistry" maxLength={40} />
        </label>
        <label className="field">
          <span>Topic <b>*</b></span>
          <input value={topic} onChange={(event) => { setTopic(event.target.value); setError(""); }} placeholder="e.g. Organic compounds" maxLength={80} />
        </label>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Date <b>*</b></span>
          <input type="date" value={date} onChange={(event) => { setDate(event.target.value); setError(""); }} />
        </label>
        <label className="field">
          <span>Start time <b>*</b></span>
          <input type="time" value={startTime} onChange={(event) => { setStartTime(event.target.value); setError(""); }} />
        </label>
      </div>
      <label className="field">
        <span>Duration <small>Minutes · 15–480</small></span>
        <input type="number" min="15" max="480" step="5" value={duration} onChange={(event) => { setDuration(event.target.value); setError(""); }} />
      </label>
      <label className="field">
        <span>Session notes <small>Optional</small></span>
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What would you like to cover?" rows="3" maxLength={400} />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-actions">
        <button className="button button-outline" type="button" onClick={onCancel}>Cancel</button>
        <button className="button button-primary" type="submit">{session ? "Save session" : "Plan session"}</button>
      </div>
    </form>
  );
}

export default function StudyPlanner() {
  const { sessions, addSession, updateSession, toggleSession, deleteSession } = useApp();
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const today = toDateKey();

  const orderedSessions = useMemo(() => [...sessions].sort(
    (a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  ), [sessions]);
  const plannedCount = sessions.filter((session) => session.status === "planned").length;
  const upcomingSessions = orderedSessions.filter((session) => session.status === "planned" && session.date >= today);

  function openCreate() {
    setEditingSession(null);
    setSessionModalOpen(true);
  }

  function openEdit(session) {
    setEditingSession(session);
    setSessionModalOpen(true);
  }

  function closeSessionModal() {
    setSessionModalOpen(false);
    setEditingSession(null);
  }

  function saveSession(values) {
    if (editingSession) updateSession(editingSession.id, values);
    else addSession(values);
    closeSessionModal();
  }

  return (
    <div className="page-content">
      <div className="page-intro-row">
        <div>
          <p className="eyebrow-label">YOUR TIME, WELL SPENT</p>
          <h2>Make a plan. Find your focus.</h2>
          <p className="page-description">{upcomingSessions.length} upcoming · {plannedCount} planned in total</p>
        </div>
        <button className="button button-primary" type="button" onClick={openCreate}>
          <Plus size={16} /> Plan a session
        </button>
      </div>

      <div className="planner-highlight panel">
        <span className="planner-highlight-icon"><Clock3 size={20} /></span>
        <div>
          <span className="panel-kicker">A GENTLE REMINDER</span>
          <h3>Focus is a practice, not a race.</h3>
          <p>Give each session one clear topic and a little room to breathe.</p>
        </div>
        <div className="planner-highlight-stat">
          <b>{sessions.filter((session) => session.status === "completed").length}</b>
          <span>sessions completed</span>
        </div>
      </div>

      <section className="planner-list-section">
        <div className="section-title-row">
          <div>
            <h2>All study sessions</h2>
            <p>Sorted by date and start time</p>
          </div>
        </div>
        {orderedSessions.length ? (
          <div className="session-list">
            {orderedSessions.map((session) => (
              <article className={`session-card panel${session.status === "completed" ? " session-card-complete" : ""}`} key={session.id}>
                <button
                  className={`session-check${session.status === "completed" ? " checked" : ""}`}
                  type="button"
                  aria-label={session.status === "completed" ? `Mark ${session.topic} planned` : `Mark ${session.topic} complete`}
                  onClick={() => toggleSession(session.id)}
                >
                  {session.status === "completed" ? <Check size={15} /> : <span />}
                </button>
                <span className="session-subject-icon"><BookOpen size={18} /></span>
                <div className="session-card-content">
                  <div className="session-card-title">
                    <span className="subject-tag">{session.subject}</span>
                    <span className={`session-state ${session.status}`}>{session.status === "completed" ? "Completed" : "Planned"}</span>
                  </div>
                  <h3>{session.topic}</h3>
                  {session.description && <p>{session.description}</p>}
                  <div className="session-card-meta">
                    <span><CalendarDays size={13} />{formatDate(session.date, { weekday: "short", month: "short", day: "numeric" })}</span>
                    <span><Clock3 size={13} />{formatTime(session.startTime)} · {session.duration} min</span>
                  </div>
                </div>
                <div className="task-actions">
                  <button type="button" aria-label={`Edit ${session.topic}`} onClick={() => openEdit(session)}><Pencil size={15} /></button>
                  <button type="button" aria-label={`Delete ${session.topic}`} onClick={() => setSessionToDelete(session)}><Trash2 size={15} /></button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="panel">
            <EmptyState
              icon={CalendarDays}
              title="No study sessions planned"
              description="Choose a topic and set aside a little time for it."
              action={<button className="button button-primary" type="button" onClick={openCreate}><Plus size={15} /> Plan your first session</button>}
            />
          </div>
        )}
      </section>

      {sessionModalOpen && (
        <Modal title={editingSession ? "Edit study session" : "Plan a study session"} onClose={closeSessionModal}>
          <SessionForm key={editingSession?.id ?? "new-session"} session={editingSession} onCancel={closeSessionModal} onSave={saveSession} />
        </Modal>
      )}
      {sessionToDelete && (
        <Modal title="Delete this session?" onClose={() => setSessionToDelete(null)} size="small">
          <p className="confirm-copy">“{sessionToDelete.topic}” will be removed from your study plan.</p>
          <div className="modal-actions">
            <button className="button button-outline" type="button" onClick={() => setSessionToDelete(null)}>Keep session</button>
            <button className="button button-danger" type="button" onClick={() => { deleteSession(sessionToDelete.id); setSessionToDelete(null); }}>Delete session</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
