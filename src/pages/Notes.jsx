import { useMemo, useState } from "react";
import { FileText, NotebookPen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";
import { useApp } from "../context/AppContext.jsx";
import { formatDateTime } from "../utils/dateUtils.js";

function NoteForm({ note, onCancel, onSave }) {
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Give your note a title.");
      return;
    }
    if (!content.trim()) {
      setError("Add a little content before saving.");
      return;
    }
    onSave({ title: title.trim(), content: content.trim() });
  }

  return (
    <form className="app-form" onSubmit={submit}>
      <label className="field">
        <span>Note title <b>*</b></span>
        <input autoFocus value={title} onChange={(event) => { setTitle(event.target.value); setError(""); }} placeholder="e.g. Ideas from today's lecture" maxLength={100} />
      </label>
      <label className="field">
        <span>Your note <b>*</b></span>
        <textarea value={content} onChange={(event) => { setContent(event.target.value); setError(""); }} placeholder="Capture a thought, a definition, or a useful reminder..." rows="8" maxLength={5000} />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-actions">
        <button className="button button-outline" type="button" onClick={onCancel}>Cancel</button>
        <button className="button button-primary" type="submit">{note ? "Save note" : "Create note"}</button>
      </div>
    </form>
  );
}

export default function Notes({ searchQuery }) {
  const { notes, addNote, updateNote, deleteNote } = useApp();
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteToDelete, setNoteToDelete] = useState(null);

  const filteredNotes = useMemo(() => notes
    .filter((note) => !searchQuery.trim() || `${note.title} ${note.content}`.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
  [notes, searchQuery]);

  function openCreate() {
    setEditingNote(null);
    setNoteModalOpen(true);
  }

  function openEdit(note) {
    setEditingNote(note);
    setNoteModalOpen(true);
  }

  function closeNoteModal() {
    setNoteModalOpen(false);
    setEditingNote(null);
  }

  function saveNote(values) {
    if (editingNote) updateNote(editingNote.id, values);
    else addNote(values);
    closeNoteModal();
  }

  return (
    <div className="page-content">
      <div className="page-intro-row">
        <div>
          <p className="eyebrow-label">A HOME FOR YOUR THOUGHTS</p>
          <h2>Keep the useful things close.</h2>
          <p className="page-description">{notes.length} {notes.length === 1 ? "note" : "notes"} saved on this device</p>
        </div>
        <button className="button button-primary" type="button" onClick={openCreate}>
          <Plus size={16} /> New note
        </button>
      </div>

      {searchQuery && (
        <p className="search-result-label">
          <Search size={14} /> Notes matching <b>“{searchQuery}”</b>
        </p>
      )}
      {filteredNotes.length ? (
        <div className="notes-grid">
          {filteredNotes.map((note) => (
            <article className="note-card panel" key={note.id}>
              <div className="note-card-header">
                <span className="note-card-icon"><FileText size={17} /></span>
                <div className="task-actions">
                  <button type="button" aria-label={`Edit ${note.title}`} onClick={() => openEdit(note)}><Pencil size={15} /></button>
                  <button type="button" aria-label={`Delete ${note.title}`} onClick={() => setNoteToDelete(note)}><Trash2 size={15} /></button>
                </div>
              </div>
              <button className="note-open-button" type="button" onClick={() => openEdit(note)}>
                <h3>{note.title}</h3>
                <p>{note.content}</p>
              </button>
              <div className="note-card-footer">
                <span>{note.updatedAt !== note.createdAt ? "Edited" : "Created"} {formatDateTime(note.updatedAt || note.createdAt)}</span>
                <span>{note.content.length} characters</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <section className="panel">
          <EmptyState
            icon={searchQuery ? Search : NotebookPen}
            title={searchQuery ? "No notes found" : "Your notes start here"}
            description={searchQuery ? "Try another search phrase." : "Save the ideas and reminders you want to find again."}
            action={!searchQuery && notes.length === 0
              ? <button className="button button-primary" type="button" onClick={openCreate}><Plus size={15} /> Write a note</button>
              : null}
          />
        </section>
      )}

      {noteModalOpen && (
        <Modal title={editingNote ? "Edit note" : "Write a note"} onClose={closeNoteModal} size="large">
          <NoteForm key={editingNote?.id ?? "new-note"} note={editingNote} onCancel={closeNoteModal} onSave={saveNote} />
        </Modal>
      )}
      {noteToDelete && (
        <Modal title="Delete this note?" onClose={() => setNoteToDelete(null)} size="small">
          <p className="confirm-copy">“{noteToDelete.title}” will be permanently removed from your notes.</p>
          <div className="modal-actions">
            <button className="button button-outline" type="button" onClick={() => setNoteToDelete(null)}>Keep note</button>
            <button className="button button-danger" type="button" onClick={() => { deleteNote(noteToDelete.id); setNoteToDelete(null); }}>Delete note</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
