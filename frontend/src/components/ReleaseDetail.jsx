import React, { useState, useEffect } from "react";
import "./ReleaseDetail.css";

function TrashIcon() {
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function ReleaseDetail({ release, onToggleStep, onUpdateInfo, onDelete, onBack }) {
  const [info, setInfo] = useState(release.additionalInfo || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Sync if release changes (e.g. after step toggle updates status)
  useEffect(() => {
    setInfo(release.additionalInfo || "");
  }, [release.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdateInfo(release.id, info);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await onDelete(release.id);
  };

  return (
    <div className="detail-page">
      {/* Toolbar / breadcrumb */}
      <div className="detail-toolbar">
        <div className="breadcrumb">
          <button className="breadcrumb-link" onClick={onBack}>
            All releases
          </button>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-current">{release.name}</span>
        </div>

        {confirmDelete ? (
          <div className="toolbar-confirm">
            <span className="confirm-text">Are you sure?</span>
            <button className="btn-confirm-danger" onClick={handleDelete}>
              Yes, delete
            </button>
            <button className="btn-toolbar-cancel" onClick={() => setConfirmDelete(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button className="btn-toolbar-delete" onClick={() => setConfirmDelete(true)}>
            Delete <TrashIcon />
          </button>
        )}
      </div>

      {/* Main card */}
      <div className="detail-card">
        {/* Release name + date row */}
        <div className="detail-fields">
          <div className="field-group">
            <label className="field-label">Release</label>
            <div className="field-value">{release.name}</div>
          </div>
          <div className="field-group">
            <label className="field-label">Date</label>
            <div className="field-value">{formatDate(release.dueDate)}</div>
          </div>
        </div>

        {/* Steps checklist */}
        <ul className="steps-list">
          {release.steps.map((step) => (
            <li
              key={step.id}
              className={`step-row ${step.completed ? "completed" : ""}`}
              onClick={() => onToggleStep(release.id, step.id)}
            >
              <span className={`step-checkbox ${step.completed ? "checked" : ""}`}>
                {step.completed && (
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="2 6 5 9 10 3" />
                  </svg>
                )}
              </span>
              <span className="step-text">{step.label}</span>
            </li>
          ))}
        </ul>

        {/* Additional remarks */}
        <div className="remarks-section">
          <label className="remarks-label">Additional remarks / tasks</label>
          <textarea
            className="remarks-textarea"
            value={info}
            onChange={(e) => setInfo(e.target.value)}
            placeholder="Please enter any other important notes for the release"
            rows={6}
          />
          <div className="remarks-footer">
            <button
              className={`btn-save ${saved ? "saved" : ""}`}
              onClick={handleSave}
              disabled={saving}
            >
              {saved ? (
                <>
                  Saved <CheckIcon />
                </>
              ) : saving ? (
                "Saving…"
              ) : (
                <>
                  Save <CheckIcon />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
