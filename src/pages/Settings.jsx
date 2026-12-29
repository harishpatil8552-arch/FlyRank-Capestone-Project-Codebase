import { useEffect, useState } from "react";
import { Check, Database, Moon, Sun, Trash2, UserRound } from "lucide-react";
import Modal from "../components/Modal.jsx";
import { useApp } from "../context/AppContext.jsx";

export default function SettingsPage() {
  const { preferences, updatePreferences, clearAllData } = useApp();
  const [displayName, setDisplayName] = useState(preferences.displayName);
  const [saved, setSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setDisplayName(preferences.displayName);
  }, [preferences.displayName]);

  function saveProfile(event) {
    event.preventDefault();
    const name = displayName.trim();
    if (!name) return;
    updatePreferences({ displayName: name });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  function toggleTheme(theme) {
    updatePreferences({ theme });
  }

  function confirmDeleteAll() {
    clearAllData();
    setConfirmClear(false);
    setDisplayName("Student");
  }

  return (
    <div className="page-content settings-page">
      <div className="page-intro-row">
        <div>
          <p className="eyebrow-label">MAKE STUDYFLOW YOURS</p>
          <h2>A few things to make it feel right.</h2>
          <p className="page-description">Your preferences are saved in this browser.</p>
        </div>
      </div>

      <section className="settings-card panel">
        <div className="settings-card-heading">
          <span className="settings-icon"><UserRound size={18} /></span>
          <div>
            <h3>Your profile</h3>
            <p>Choose the name you&apos;ll see in your workspace.</p>
          </div>
        </div>
        <form className="settings-form" onSubmit={saveProfile}>
          <label className="field settings-name-field">
            <span>Display name</span>
            <input value={displayName} onChange={(event) => { setDisplayName(event.target.value); setSaved(false); }} maxLength={40} />
          </label>
          <button className="button button-primary" type="submit" disabled={!displayName.trim()}>
            {saved ? <Check size={15} /> : null}
            {saved ? "Saved" : "Save name"}
          </button>
        </form>
      </section>

      <section className="settings-card panel">
        <div className="settings-card-heading">
          <span className="settings-icon settings-icon-teal"><Sun size={18} /></span>
          <div>
            <h3>Appearance</h3>
            <p>Choose a comfortable theme for your study space.</p>
          </div>
        </div>
        <div className="theme-picker" role="group" aria-label="Choose appearance theme">
          <button
            className={`theme-option${preferences.theme === "light" ? " selected" : ""}`}
            type="button"
            aria-pressed={preferences.theme === "light"}
            onClick={() => toggleTheme("light")}
          >
            <Sun size={17} /> Light
          </button>
          <button
            className={`theme-option${preferences.theme === "dark" ? " selected" : ""}`}
            type="button"
            aria-pressed={preferences.theme === "dark"}
            onClick={() => toggleTheme("dark")}
          >
            <Moon size={17} /> Dark
          </button>
        </div>
      </section>

      <section className="settings-card panel storage-settings">
        <div className="settings-card-heading">
          <span className="settings-icon settings-icon-orange"><Database size={18} /></span>
          <div>
            <h3>Your data</h3>
            <p>Tasks, sessions, notes, and preferences are stored locally in this browser.</p>
          </div>
        </div>
        <div className="storage-action-row">
          <div>
            <b>Clear all StudyFlow data</b>
            <small>This removes saved tasks, study sessions, notes, and profile settings from this browser.</small>
          </div>
          <button className="button button-danger-outline" type="button" onClick={() => setConfirmClear(true)}>
            <Trash2 size={15} /> Clear data
          </button>
        </div>
      </section>

      <div className="about-app-card">
        <span className="about-app-logo"><img src="/assets/studyflow-mark.svg" alt="" /></span>
        <div>
          <b>StudyFlow · Student Productivity Manager</b>
          <p>A private, offline-friendly workspace. No account or server required.</p>
        </div>
        <span className="app-version">VERSION 1.0</span>
      </div>

      {confirmClear && (
        <Modal title="Clear all StudyFlow data?" onClose={() => setConfirmClear(false)} size="small">
          <p className="confirm-copy">
            This permanently removes all tasks, study sessions, notes, and saved preferences from this browser. You&apos;ll start with an empty workspace.
          </p>
          <div className="modal-actions">
            <button className="button button-outline" type="button" onClick={() => setConfirmClear(false)}>Cancel</button>
            <button className="button button-danger" type="button" onClick={confirmDeleteAll}>Clear all data</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
