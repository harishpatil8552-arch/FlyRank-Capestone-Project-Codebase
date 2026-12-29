# StudyFlow — Student Productivity Manager

StudyFlow is a small, private productivity workspace for students. It brings tasks, study sessions, notes, a monthly calendar, and progress insights into one responsive application without requiring an account or backend.

## The problem it solves

Coursework, study plans, and useful notes can end up scattered across different tools. StudyFlow keeps them together, makes deadlines easier to see, and helps students review progress using the work they actually record.

## Main features

- Public welcome page that introduces StudyFlow and opens the workspace.
- Personal dashboard with live task counts, today's tasks and sessions, upcoming deadlines, recent activity, and a weekly completion chart.
- Task manager with create, edit, complete/reopen, delete confirmation, priority/status filters, deadlines, and search.
- Study planner with editable sessions, subject/topic, date, time, duration, descriptions, and completion tracking.
- Searchable personal notes with create, edit, delete, and modified dates.
- Monthly calendar populated only from saved task deadlines and study sessions.
- Progress analytics calculated from task completion and completed study sessions.
- Persistent display name and light/dark theme settings.
- Optional starter tasks and sessions are created on the first launch. They can be edited or deleted like any other data.

## Technology

- React and JavaScript (ES6+)
- Vite
- CSS3
- Lucide React
- Browser LocalStorage for persistence

## Install and run

Use Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local address printed by Vite (normally `http://localhost:5173`). Create a production build with `npm run build`, or serve that build locally with `npm run preview`.

## Folder structure

```text
Capestone Project/
├── public/
│   └── assets/
│       └── studyflow-mark.svg
├── src/
│   ├── components/
│   │   ├── CalendarView.jsx
│   │   ├── EmptyState.jsx
│   │   ├── Modal.jsx
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── StatCard.jsx
│   │   └── TaskCard.jsx
│   ├── context/
│   │   └── AppContext.jsx
│   ├── pages/
│   │   ├── Calendar.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Home.jsx
│   │   ├── Notes.jsx
│   │   ├── Progress.jsx
│   │   ├── Settings.jsx
│   │   ├── StudyPlanner.jsx
│   │   └── Tasks.jsx
│   ├── utils/
│   │   ├── dateUtils.js
│   │   └── storage.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## How LocalStorage works

The app loads tasks, sessions, notes, and preferences from separate `studyflow_*` LocalStorage keys when it starts. Changes are saved as state updates occur, so data remains after refresh and stays on the current browser/device. A small initialization marker ensures starter examples are added only once. **Settings → Clear all data** removes saved user data and resets the profile/theme without re-adding the examples.

LocalStorage is browser-local and is not a cloud backup. Clearing browser site data also removes the StudyFlow data.

## Future scope

- Optional export/import backup for moving LocalStorage data between devices.
- A week-focused planner view and recurring study sessions.
- More detailed subject-level analytics.
- Optional reminders through browser notifications, with user permission.
