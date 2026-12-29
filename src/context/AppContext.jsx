import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  clearStoredData,
  createId,
  DEFAULT_PREFERENCES,
  initializeAppData,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from "../utils/storage.js";

const AppContext = createContext(null);

function loadInitialState() {
  initializeAppData();
  return {
    tasks: readStorage(STORAGE_KEYS.tasks, []),
    sessions: readStorage(STORAGE_KEYS.sessions, []),
    notes: readStorage(STORAGE_KEYS.notes, []),
    preferences: readStorage(STORAGE_KEYS.preferences, DEFAULT_PREFERENCES),
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => writeStorage(STORAGE_KEYS.tasks, state.tasks), [state.tasks]);
  useEffect(() => writeStorage(STORAGE_KEYS.sessions, state.sessions), [state.sessions]);
  useEffect(() => writeStorage(STORAGE_KEYS.notes, state.notes), [state.notes]);
  useEffect(() => writeStorage(STORAGE_KEYS.preferences, state.preferences), [state.preferences]);

  const value = useMemo(() => ({
    ...state,
    addTask(task) {
      const now = new Date().toISOString();
      const newTask = { ...task, id: createId(), status: "pending", createdAt: now, updatedAt: now };
      setState((current) => ({ ...current, tasks: [newTask, ...current.tasks] }));
      return newTask;
    },
    updateTask(id, changes) {
      const now = new Date().toISOString();
      setState((current) => ({
        ...current,
        tasks: current.tasks.map((task) => task.id === id
          ? { ...task, ...changes, updatedAt: now }
          : task),
      }));
    },
    toggleTask(id) {
      const now = new Date().toISOString();
      setState((current) => ({
        ...current,
        tasks: current.tasks.map((task) => {
          if (task.id !== id) return task;
          const nextStatus = task.status === "completed" ? "pending" : "completed";
          return {
            ...task,
            status: nextStatus,
            completedAt: nextStatus === "completed" ? now : null,
            updatedAt: now,
          };
        }),
      }));
    },
    deleteTask(id) {
      setState((current) => ({ ...current, tasks: current.tasks.filter((task) => task.id !== id) }));
    },
    addSession(session) {
      const newSession = {
        ...session,
        id: createId(),
        status: "planned",
        createdAt: new Date().toISOString(),
      };
      setState((current) => ({ ...current, sessions: [...current.sessions, newSession] }));
      return newSession;
    },
    updateSession(id, changes) {
      setState((current) => ({
        ...current,
        sessions: current.sessions.map((session) => session.id === id
          ? { ...session, ...changes }
          : session),
      }));
    },
    toggleSession(id) {
      const now = new Date().toISOString();
      setState((current) => ({
        ...current,
        sessions: current.sessions.map((session) => {
          if (session.id !== id) return session;
          const nextStatus = session.status === "completed" ? "planned" : "completed";
          return { ...session, status: nextStatus, completedAt: nextStatus === "completed" ? now : null };
        }),
      }));
    },
    deleteSession(id) {
      setState((current) => ({ ...current, sessions: current.sessions.filter((session) => session.id !== id) }));
    },
    addNote(note) {
      const now = new Date().toISOString();
      const newNote = { ...note, id: createId(), createdAt: now, updatedAt: now };
      setState((current) => ({ ...current, notes: [newNote, ...current.notes] }));
      return newNote;
    },
    updateNote(id, changes) {
      const now = new Date().toISOString();
      setState((current) => ({
        ...current,
        notes: current.notes.map((note) => note.id === id
          ? { ...note, ...changes, updatedAt: now }
          : note),
      }));
    },
    deleteNote(id) {
      setState((current) => ({ ...current, notes: current.notes.filter((note) => note.id !== id) }));
    },
    updatePreferences(changes) {
      setState((current) => ({
        ...current,
        preferences: { ...current.preferences, ...changes },
      }));
    },
    clearAllData() {
      clearStoredData();
      setState({
        tasks: [],
        sessions: [],
        notes: [],
        preferences: { ...DEFAULT_PREFERENCES },
      });
    },
  }), [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider.");
  return context;
}
