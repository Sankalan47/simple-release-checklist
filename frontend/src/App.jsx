import React, { useState, useEffect } from "react";
import { api } from "./api.js";
import ReleaseDetail from "./components/ReleaseDetail.jsx";
import CreateReleaseModal from "./components/CreateReleaseModal.jsx";
import "./App.css";

const STATUS_LABEL = { planned: "Planned", ongoing: "Ongoing", done: "Done" };

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function EyeIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}

export default function App() {
  const [releases, setReleases] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    api
      .getReleases()
      .then(setReleases)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (data) => {
    const release = await api.createRelease(data);
    setReleases((prev) =>
      [...prev, release].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)),
    );
    setSelected(release);
    setShowCreate(false);
  };

  const handleToggleStep = async (releaseId, stepId) => {
    const release = releases.find((r) => r.id === releaseId);
    if (!release) return;
    const alreadyDone = release.stepsCompleted.includes(stepId);
    const newSteps = alreadyDone
      ? release.stepsCompleted.filter((s) => s !== stepId)
      : [...release.stepsCompleted, stepId];
    const updated = await api.updateRelease(releaseId, { stepsCompleted: newSteps });
    setReleases((prev) => prev.map((r) => (r.id === releaseId ? updated : r)));
    if (selected?.id === releaseId) setSelected(updated);
  };

  const handleUpdateInfo = async (releaseId, additionalInfo) => {
    const updated = await api.updateRelease(releaseId, { additionalInfo });
    setReleases((prev) => prev.map((r) => (r.id === releaseId ? updated : r)));
    if (selected?.id === releaseId) setSelected(updated);
    return updated;
  };

  const handleDelete = async (releaseId) => {
    await api.deleteRelease(releaseId);
    setReleases((prev) => prev.filter((r) => r.id !== releaseId));
    if (selected?.id === releaseId) setSelected(null);
    setConfirmDeleteId(null);
  };

  // ── Detail view ──────────────────────────────────────────────
  if (selected) {
    return (
      <div className="app">
        <div className="page-hero">
          <h1>ReleaseCheck</h1>
          <p>Your all-in-one release checklist tool</p>
        </div>
        <main className="main">
          <ReleaseDetail
            release={selected}
            onToggleStep={handleToggleStep}
            onUpdateInfo={handleUpdateInfo}
            onDelete={handleDelete}
            onBack={() => setSelected(null)}
          />
        </main>
      </div>
    );
  }

  // ── List view ────────────────────────────────────────────────
  return (
    <div className="app">
      <div className="page-hero">
        <h1>ReleaseCheck</h1>
        <p>Your all-in-one release checklist tool</p>
      </div>

      <main className="main">
        {loading ? (
          <div className="loading">Loading releases…</div>
        ) : error ? (
          <div className="error-state">
            <p>Failed to connect: {error}</p>
            <p className="error-hint">Make sure the backend is running and DATABASE_URL is set.</p>
          </div>
        ) : (
          <div className="releases-card">
            <div className="card-toolbar">
              <span className="card-tab">All releases</span>
              <button className="btn-new" onClick={() => setShowCreate(true)}>
                New release <span className="btn-new-icon">⊕</span>
              </button>
            </div>

            {releases.length === 0 ? (
              <div className="table-empty">
                No releases yet.{" "}
                <button className="btn-link" onClick={() => setShowCreate(true)}>
                  Create your first one →
                </button>
              </div>
            ) : (
              <table className="releases-table">
                <thead>
                  <tr>
                    <th>Release</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th></th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {releases.map((release) => (
                    <tr key={release.id}>
                      <td>{release.name}</td>
                      <td>{formatDate(release.dueDate)}</td>
                      <td>
                        <span className={`status-badge status-${release.status}`}>
                          {STATUS_LABEL[release.status]}
                        </span>
                      </td>
                      <td>
                        <button className="btn-view" onClick={() => setSelected(release)}>
                          View <EyeIcon />
                        </button>
                      </td>
                      <td>
                        {confirmDeleteId === release.id ? (
                          <span className="confirm-inline">
                            <button
                              className="btn-confirm-del"
                              onClick={() => handleDelete(release.id)}
                            >
                              Confirm
                            </button>
                            <button
                              className="btn-cancel-del"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            className="btn-delete-row"
                            onClick={() => setConfirmDeleteId(release.id)}
                          >
                            Delete <TrashIcon />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>

      {showCreate && (
        <CreateReleaseModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}
    </div>
  );
}
