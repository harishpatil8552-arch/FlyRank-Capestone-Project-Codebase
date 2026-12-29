import { useEffect, useMemo, useState } from "react";
import { ClipboardList, Plus, Search, SlidersHorizontal } from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { useApp } from "../context/AppContext.jsx";

function TaskForm({ task, onCancel, onSave }) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [subject, setSubject] = useState(task?.subject ?? "");
  const [priority, setPriority] = useState(task?.priority ?? "Medium");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Please enter a task title.");
      return;
    }
    onSave({
      title: trimmedTitle,
      description: description.trim(),
      subject: subject.trim() || "General",
      priority,
      dueDate,
    });
  }

  return (
    <form className="app-form" onSubmit={submit}>
      <label className="field">
        <span>Task title <b>*</b></span>
        <input autoFocus value={title} onChange={(event) => { setTitle(event.target.value); setError(""); }} placeholder="e.g. Review lecture notes" maxLength={100} />
        {error && <small className="field-error" role="alert">{error}</small>}
      </label>
      <label className="field">
        <span>Description <small>Optional</small></span>
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add a few details to help you get started..." rows="3" maxLength={500} />
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Subject or category</span>
          <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="e.g. Biology" maxLength={40} />
        </label>
        <label className="field">
          <span>Priority</span>
          <select value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
      </div>
      <label className="field">
        <span>Deadline <small>Optional</small></span>
        <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
      </label>
      <div className="modal-actions">
        <button className="button button-outline" type="button" onClick={onCancel}>Cancel</button>
        <button className="button button-primary" type="submit">{task ? "Save changes" : "Create task"}</button>
      </div>
    </form>
  );
}

export default function Tasks({ searchQuery, createRequest, onCreateRequestHandled }) {
  const { tasks, addTask, updateTask, toggleTask, deleteTask } = useApp();
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const filteredTasks = useMemo(() => tasks
    .filter((task) => statusFilter === "all" || task.status === statusFilter)
    .filter((task) => priorityFilter === "all" || task.priority.toLowerCase() === priorityFilter)
    .filter((task) => {
      const query = searchQuery.trim().toLowerCase();
      return !query || [task.title, task.description, task.subject].some((value) => value?.toLowerCase().includes(query));
    })
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "pending" ? -1 : 1;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    }), [priorityFilter, searchQuery, statusFilter, tasks]);

  function openCreate() {
    setEditingTask(null);
    setTaskModalOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setTaskModalOpen(true);
  }

  function closeTaskModal() {
    setTaskModalOpen(false);
    setEditingTask(null);
  }

  function saveTask(values) {
    if (editingTask) updateTask(editingTask.id, values);
    else addTask(values);
    closeTaskModal();
  }

  const pendingCount = tasks.filter((task) => task.status === "pending").length;
  const completeCount = tasks.length - pendingCount;

  useEffect(() => {
    if (createRequest > 0) {
      openCreate();
      onCreateRequestHandled();
    }
  }, [createRequest, onCreateRequestHandled]);

  return (
    <div className="page-content">
      <div className="page-intro-row">
        <div>
          <p className="eyebrow-label">YOUR PERSONAL TO-DO LIST</p>
          <h2>Make room for what matters.</h2>
          <p className="page-description">{pendingCount} pending · {completeCount} completed</p>
        </div>
        <button className="button button-primary" type="button" onClick={openCreate}>
          <Plus size={16} /> New task
        </button>
      </div>

      <section className="panel tasks-panel">
        <div className="task-toolbar">
          <div className="task-filter-group" aria-label="Filter tasks by status">
            {[
              { id: "all", label: `All tasks (${tasks.length})` },
              { id: "pending", label: `To do (${pendingCount})` },
              { id: "completed", label: `Completed (${completeCount})` },
            ].map((filter) => (
              <button
                className={`filter-tab${statusFilter === filter.id ? " selected" : ""}`}
                type="button"
                key={filter.id}
                aria-pressed={statusFilter === filter.id}
                onClick={() => setStatusFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <label className="select-filter">
            <SlidersHorizontal size={15} aria-hidden="true" />
            <select aria-label="Filter tasks by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
          </label>
        </div>
        {searchQuery && (
          <p className="search-result-label">
            <Search size={14} /> Results for <b>“{searchQuery}”</b>
          </p>
        )}
        {filteredTasks.length ? (
          <div className="task-list">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onEdit={openEdit}
                onDelete={setTaskToDelete}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={searchQuery || statusFilter !== "all" || priorityFilter !== "all" ? Search : ClipboardList}
            title={searchQuery || statusFilter !== "all" || priorityFilter !== "all" ? "No matching tasks" : "Your task list is clear"}
            description={searchQuery || statusFilter !== "all" || priorityFilter !== "all"
              ? "Try a different search or adjust your filters."
              : "Add a task to give your next study session a starting point."}
            action={tasks.length === 0 && !searchQuery
              ? <button className="button button-primary" type="button" onClick={openCreate}><Plus size={15} /> Create a task</button>
              : null}
          />
        )}
      </section>

      {taskModalOpen && (
        <Modal title={editingTask ? "Edit task" : "Create a task"} onClose={closeTaskModal}>
          <TaskForm key={editingTask?.id ?? "new-task"} task={editingTask} onCancel={closeTaskModal} onSave={saveTask} />
        </Modal>
      )}

      {taskToDelete && (
        <Modal title="Delete this task?" onClose={() => setTaskToDelete(null)} size="small">
          <p className="confirm-copy">“{taskToDelete.title}” will be removed from your task list. This can&apos;t be undone.</p>
          <div className="modal-actions">
            <button className="button button-outline" type="button" onClick={() => setTaskToDelete(null)}>Keep task</button>
            <button className="button button-danger" type="button" onClick={() => { deleteTask(taskToDelete.id); setTaskToDelete(null); }}>Delete task</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
