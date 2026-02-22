import React from "react";
import "./ReleaseList.css";

const STATUS_LABEL = { planned: "Planned", ongoing: "Ongoing", done: "Done" };

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function Progress({ steps }) {
  const done = steps.filter((s) => s.completed).length;
  const pct = steps.length ? (done / steps.length) * 100 : 0;
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function ReleaseList({ releases, selected, onSelect, onNew }) {
  return (
    <aside className="release-list">
      <div className="list-header">
        <span className="list-title">Releases</span>
        <span className="list-count">{releases.length}</span>
      </div>

      {releases.length === 0 ? (
        <div className="list-empty">
          <p>No releases yet.</p>
          <button className="btn-link" onClick={onNew}>
            Create your first one →
          </button>
        </div>
      ) : (
        <ul className="list">
          {releases.map((release) => (
            <li
              key={release.id}
              className={`list-item ${selected?.id === release.id ? "active" : ""} status-${release.status}`}
              onClick={() => onSelect(release)}
            >
              <div className="item-top">
                <span className="item-name">{release.name}</span>
                <span className={`badge badge-${release.status}`}>
                  {STATUS_LABEL[release.status]}
                </span>
              </div>
              <div className="item-date">{formatDate(release.dueDate)}</div>
              <Progress steps={release.steps} />
              <div className="item-steps">
                {release.steps.filter((s) => s.completed).length}/{release.steps.length} steps
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
