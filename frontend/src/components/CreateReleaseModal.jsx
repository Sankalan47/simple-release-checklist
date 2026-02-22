import React, { useState, useEffect } from "react";
import "./CreateReleaseModal.css";

export default function CreateReleaseModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !dueDate) {
      setError("Name and due date are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onCreate({ name: name.trim(), dueDate, additionalInfo: additionalInfo.trim() || null });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2>New Release</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="label">
              Release name <span className="req">*</span>
            </label>
            <input
              className="input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. v2.1.0"
              autoFocus
            />
          </div>

          <div className="field">
            <label className="label">
              Due date <span className="req">*</span>
            </label>
            <input
              className="input"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">
              Additional info <span className="optional">(optional)</span>
            </label>
            <textarea
              className="input textarea"
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Jira ticket, Slack thread, notes…"
              rows={3}
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="submit" className="btn-create" disabled={loading}>
              {loading ? "Creating…" : "Create release"}
            </button>
            <button type="button" className="btn-cancel-modal" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
