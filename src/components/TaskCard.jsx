import { CalendarDays, Check, Circle, Pencil, Trash2 } from "lucide-react";
import { formatDate } from "../utils/dateUtils.js";

export default function TaskCard({ task, onToggle, onEdit, onDelete, compact = false }) {
  const isComplete = task.status === "completed";
  return (
    <article className={`task-card${isComplete ? " task-complete" : ""}${compact ? " task-compact" : ""}`}>
      <button
        className="task-check"
        type="button"
        aria-label={isComplete ? `Mark ${task.title} pending` : `Mark ${task.title} completed`}
        onClick={() => onToggle(task.id)}
      >
        {isComplete ? <Check size={14} /> : <Circle size={17} strokeWidth={1.7} />}
      </button>
      <div className="task-card-main">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <span className={`priority-tag priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
        </div>
        {task.description && !compact && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span className="subject-tag">{task.subject || "General"}</span>
          {task.dueDate && (
            <span className="task-deadline">
              <CalendarDays size={13} aria-hidden="true" />
              {formatDate(task.dueDate, { month: "short", day: "numeric" })}
            </span>
          )}
        </div>
      </div>
      {!compact && (
        <div className="task-actions">
          <button type="button" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}>
            <Pencil size={15} />
          </button>
          <button type="button" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}>
            <Trash2 size={15} />
          </button>
        </div>
      )}
    </article>
  );
}
