import { useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { AppProvider, useApp } from "./context/AppContext.jsx";
import Calendar from "./pages/Calendar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Home from "./pages/Home.jsx";
import Notes from "./pages/Notes.jsx";
import Progress from "./pages/Progress.jsx";
import SettingsPage from "./pages/Settings.jsx";
import StudyPlanner from "./pages/StudyPlanner.jsx";
import Tasks from "./pages/Tasks.jsx";

const pageTitles = {
  dashboard: "Dashboard",
  tasks: "My Tasks",
  planner: "Study Planner",
  notes: "Notes",
  calendar: "Calendar",
  progress: "Progress",
  settings: "Settings",
};

function StudyFlowWorkspace() {
  const { tasks, sessions, preferences, toggleTask } = useApp();
  const [activePage, setActivePage] = useState("dashboard");
  const [showLanding, setShowLanding] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createTaskRequest, setCreateTaskRequest] = useState(0);

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme === "dark" ? "dark" : "light";
  }, [preferences.theme]);

  function navigate(page) {
    setActivePage(page);
    setMobileMenuOpen(false);
  }

  function resetHomeLocation() {
    if (window.location.hash) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function openWorkspace() {
    resetHomeLocation();
    setShowLanding(false);
  }

  function openHome() {
    resetHomeLocation();
    setActivePage("dashboard");
    setSearchQuery("");
    setMobileMenuOpen(false);
    setShowLanding(true);
  }

  if (showLanding) {
    return <Home onEnter={openWorkspace} />;
  }

  function openTaskCreator() {
    setSearchQuery("");
    setActivePage("tasks");
    setCreateTaskRequest((request) => request + 1);
  }

  function handleSearch(value) {
    setSearchQuery(value);
    if (value.trim() && activePage !== "notes" && activePage !== "tasks") {
      setActivePage("tasks");
    }
  }

  let page;
  switch (activePage) {
    case "tasks":
      page = (
        <Tasks
          searchQuery={searchQuery}
          createRequest={createTaskRequest}
          onCreateRequestHandled={() => setCreateTaskRequest(0)}
        />
      );
      break;
    case "planner":
      page = <StudyPlanner />;
      break;
    case "notes":
      page = <Notes searchQuery={searchQuery} />;
      break;
    case "calendar":
      page = <Calendar onNavigate={navigate} />;
      break;
    case "progress":
      page = <Progress />;
      break;
    case "settings":
      page = <SettingsPage />;
      break;
    default:
      page = (
        <Dashboard
          tasks={tasks}
          sessions={sessions}
          displayName={preferences.displayName}
          onNavigate={navigate}
          onAddTask={openTaskCreator}
          onToggleTask={toggleTask}
        />
      );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        onHome={openHome}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <div className="main-area">
        <Navbar
          title={pageTitles[activePage] ?? "Dashboard"}
          searchQuery={searchQuery}
          onSearch={handleSearch}
          onMenuClick={() => setMobileMenuOpen((open) => !open)}
          onOpenSettings={() => navigate("settings")}
          tasks={tasks}
          sessions={sessions}
          displayName={preferences.displayName}
        />
        <main className="page-main" id="main" key={activePage}>
          {page}
          <footer className="workspace-footer">
            <span>StudyFlow · Your space to make progress</span>
            <span>Saved on this device</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <StudyFlowWorkspace />
    </AppProvider>
  );
}
