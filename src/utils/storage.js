import { addDays, toDateKey } from "./dateUtils.js";

export const STORAGE_KEYS = {
  tasks: "studyflow_tasks",
  sessions: "studyflow_sessions",
  notes: "studyflow_notes",
  preferences: "studyflow_preferences",
  initialized: "studyflow_initialized",
};

export const DEFAULT_PREFERENCES = {
  displayName: "Student",
  theme: "light",
};

function getSeedData() {
  const today = new Date();
  const yesterday = addDays(today, -1);
  const tomorrow = addDays(today, 1);

  return {
    tasks: [
      {
        id: "sample-task-today",
        title: "Review biology lecture notes",
        description: "Summarize the key ideas from this week's lecture.",
        subject: "Biology",
        priority: "High",
        dueDate: toDateKey(today),
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "sample-task-math",
        title: "Submit calculus problem set",
        description: "Finish questions 4–10 and check the worked examples.",
        subject: "Mathematics",
        priority: "High",
        dueDate: toDateKey(tomorrow),
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "sample-task-complete",
        title: "Read chapter 4: Cell structure",
        description: "Review the chapter and note the unfamiliar terms.",
        subject: "Biology",
        priority: "Medium",
        dueDate: toDateKey(addDays(today, 3)),
        status: "completed",
        completedAt: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 16, 30).toISOString(),
        createdAt: new Date(yesterday).toISOString(),
        updatedAt: new Date(yesterday).toISOString(),
      },
      {
        id: "sample-task-literature",
        title: "Prepare literature seminar questions",
        description: "Bring three discussion prompts to the seminar.",
        subject: "English",
        priority: "Low",
        dueDate: toDateKey(addDays(today, 5)),
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    sessions: [
      {
        id: "sample-session-complete",
        subject: "Biology",
        topic: "Chapter 3 recap",
        date: toDateKey(yesterday),
        startTime: "17:00",
        duration: 45,
        description: "Review cell structures and complete flashcards.",
        status: "completed",
        completedAt: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 17, 45).toISOString(),
        createdAt: new Date(yesterday).toISOString(),
      },
      {
        id: "sample-session-today",
        subject: "Mathematics",
        topic: "Practice integrals",
        date: toDateKey(today),
        startTime: "16:00",
        duration: 60,
        description: "Work through the practice sheet and check solutions.",
        status: "planned",
        createdAt: new Date().toISOString(),
      },
      {
        id: "sample-session-next",
        subject: "English",
        topic: "Seminar reading",
        date: toDateKey(tomorrow),
        startTime: "10:00",
        duration: 30,
        description: "Read the assigned article and capture key points.",
        status: "planned",
        createdAt: new Date().toISOString(),
      },
    ],
    notes: [],
    preferences: DEFAULT_PREFERENCES,
  };
}

export function readStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.error(`StudyFlow could not read local data "${key}".`, error);
    return fallback;
  }
}

export function writeStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`StudyFlow could not save local data "${key}".`, error);
  }
}

export function initializeAppData() {
  if (typeof window === "undefined") return;
  try {
    if (window.localStorage.getItem(STORAGE_KEYS.initialized) === "true") return;
    const seed = getSeedData();
    Object.entries(seed).forEach(([name, value]) => {
      writeStorage(STORAGE_KEYS[name], value);
    });
    window.localStorage.setItem(STORAGE_KEYS.initialized, "true");
  } catch (error) {
    console.error("StudyFlow could not initialize local data.", error);
  }
}

export function clearStoredData() {
  if (typeof window === "undefined") return;
  try {
    [STORAGE_KEYS.tasks, STORAGE_KEYS.sessions, STORAGE_KEYS.notes, STORAGE_KEYS.preferences]
      .forEach((key) => window.localStorage.removeItem(key));
    window.localStorage.setItem(STORAGE_KEYS.initialized, "true");
  } catch (error) {
    console.error("StudyFlow could not clear local data.", error);
  }
}

export function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
