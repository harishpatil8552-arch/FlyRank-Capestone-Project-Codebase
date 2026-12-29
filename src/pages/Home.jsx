import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CircleCheck,
  ListTodo,
  NotebookPen,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { formatDate, toDateKey } from "../utils/dateUtils.js";

const features = [
  {
    icon: ListTodo,
    title: "Keep tasks clear",
    description: "Capture coursework, add due dates, and see what needs your attention next.",
  },
  {
    icon: CalendarDays,
    title: "Plan study time",
    description: "Turn a busy week into manageable sessions with topics and realistic durations.",
  },
  {
    icon: NotebookPen,
    title: "Save useful notes",
    description: "Keep lecture reminders and ideas close to the work they support.",
  },
  {
    icon: BarChart3,
    title: "Notice your progress",
    description: "See completion and study time based on the tasks and sessions you record.",
  },
];

function scrollToSection(event, id) {
  event.preventDefault();
  const section = document.getElementById(id);
  if (!section) return;

  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}#${id}`,
  );
  const top = window.scrollY + section.getBoundingClientRect().top - 84;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

export default function Home({ onEnter }) {
  const { tasks, sessions } = useApp();
  const today = toDateKey();
  const pendingTasks = tasks.filter((task) => task.status === "pending");
  const completedTasks = tasks.filter((task) => task.status === "completed");
  const completionRate = tasks.length
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 0;
  const upcomingTasks = pendingTasks
    .filter((task) => task.dueDate && task.dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 2);
  const plannedSessions = sessions.filter((session) => session.status === "planned").length;

  return (
    <div className="home-page" id="home">
      <header className="home-header">
        <div className="home-header-inner">
          <a
            className="home-brand"
            href="#home"
            aria-label="StudyFlow home"
            onClick={(event) => scrollToSection(event, "home")}
          >
            <img src="/assets/studyflow-mark.svg" alt="" />
            <span>
              <b>StudyFlow</b>
              <small>STUDENT SPACE</small>
            </span>
          </a>
          <nav className="home-nav" aria-label="Main navigation">
            <a href="#features" onClick={(event) => scrollToSection(event, "features")}>Features</a>
            <a href="#how-it-works" onClick={(event) => scrollToSection(event, "how-it-works")}>How it works</a>
            <a href="#privacy" onClick={(event) => scrollToSection(event, "privacy")}>Privacy</a>
          </nav>
          <button className="home-header-cta" type="button" onClick={onEnter}>
            Open workspace <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main>
        <section className="home-hero home-container" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <div className="home-eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              A calmer way to study
            </div>
            <h1 id="home-title">
              Make room for <span>what matters.</span>
            </h1>
            <p className="home-hero-description">
              Keep your tasks, study sessions, and notes in one simple space—so you can spend
              less time organizing and more time learning.
            </p>
            <div className="home-hero-actions">
              <button className="home-primary-button" type="button" onClick={onEnter}>
                Open my workspace <ArrowRight size={17} aria-hidden="true" />
              </button>
              <a
                className="home-secondary-button"
                href="#features"
                onClick={(event) => scrollToSection(event, "features")}
              >
                Explore features
              </a>
            </div>
            <div className="home-trust-row">
              <span><ShieldCheck size={16} aria-hidden="true" /> Private on this device</span>
              <span><CircleCheck size={16} aria-hidden="true" /> No account needed</span>
            </div>
          </div>

          <section className="home-preview" aria-label="Live workspace preview">
            <div className="home-preview-heading">
              <div>
                <span className="home-preview-kicker">YOUR STUDY SPACE</span>
                <h2>This week</h2>
              </div>
              <span className="home-preview-date">
                {formatDate(new Date(), { month: "short", day: "numeric" })}
              </span>
            </div>

            <div className="home-preview-stats">
              <div>
                <span>Tasks</span>
                <b>{tasks.length}</b>
              </div>
              <div>
                <span>To do</span>
                <b>{pendingTasks.length}</b>
              </div>
              <div>
                <span>Planned sessions</span>
                <b>{plannedSessions}</b>
              </div>
            </div>

            <div className="home-preview-progress">
              <div>
                <span>Tasks completed</span>
                <b>{completionRate}%</b>
              </div>
              <span className="home-progress-track">
                <span style={{ width: `${completionRate}%` }} />
              </span>
            </div>

            <div className="home-preview-list">
              <div className="home-preview-list-heading">
                <span>Coming up</span>
                <ListTodo size={16} aria-hidden="true" />
              </div>
              {upcomingTasks.length ? upcomingTasks.map((task) => (
                <div className="home-preview-task" key={task.id}>
                  <span className="home-task-check" aria-hidden="true" />
                  <span className="home-task-name">{task.title}</span>
                  <time dateTime={task.dueDate}>
                    {formatDate(new Date(`${task.dueDate}T12:00:00`), { month: "short", day: "numeric" })}
                  </time>
                </div>
              )) : (
                <p className="home-preview-empty">Your upcoming list is clear. Add a task whenever one comes up.</p>
              )}
            </div>

            <div className="home-preview-note">
              <span className="home-preview-note-icon"><BookOpen size={16} aria-hidden="true" /></span>
              <span>
                <b>A little progress adds up.</b>
                <small>Your space is ready when you are.</small>
              </span>
              <CalendarDays size={17} aria-hidden="true" />
            </div>
          </section>
        </section>

        <section className="home-features-section" id="features" aria-labelledby="features-title">
          <div className="home-container">
            <div className="home-section-heading">
              <span className="home-section-kicker">ONE SPACE, LESS SCATTER</span>
              <h2 id="features-title">Everything you need to stay on track.</h2>
              <p>Simple tools that work together, without getting in the way.</p>
            </div>
            <div className="home-feature-grid">
              {features.map(({ icon: Icon, title, description }) => (
                <article className="home-feature-card" key={title}>
                  <span className="home-feature-icon"><Icon size={20} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="home-how-section" id="how-it-works" aria-labelledby="how-title">
          <div className="home-container home-how-layout">
            <div className="home-section-heading home-how-heading">
              <span className="home-section-kicker">BUILT FOR REAL STUDY DAYS</span>
              <h2 id="how-title">Start small. Keep moving.</h2>
              <p>StudyFlow keeps the process intentionally simple.</p>
            </div>
            <ol className="home-steps">
              <li>
                <span>01</span>
                <div><h3>Capture what’s on your mind</h3><p>Add assignments, topics to review, or quick notes.</p></div>
              </li>
              <li>
                <span>02</span>
                <div><h3>Make a plan that fits</h3><p>Set deadlines and schedule focused study sessions.</p></div>
              </li>
              <li>
                <span>03</span>
                <div><h3>See the progress you made</h3><p>Check your calendar and celebrate completed work.</p></div>
              </li>
            </ol>
          </div>
        </section>

        <section className="home-privacy-section" id="privacy" aria-labelledby="privacy-title">
          <div className="home-container home-privacy-card">
            <span className="home-privacy-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
            <div>
              <span className="home-section-kicker">YOUR WORKSPACE, YOURS</span>
              <h2 id="privacy-title">Your study data stays on this device.</h2>
              <p>No account or server is required. StudyFlow saves your work in this browser.</p>
            </div>
            <button className="home-primary-button" type="button" onClick={onEnter}>
              Get started <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-container">
          <a
            className="home-brand home-footer-brand"
            href="#home"
            onClick={(event) => scrollToSection(event, "home")}
          >
            <img src="/assets/studyflow-mark.svg" alt="" />
            <span><b>StudyFlow</b><small>STUDENT SPACE</small></span>
          </a>
          <span>A little progress, at your pace.</span>
        </div>
      </footer>
    </div>
  );
}
