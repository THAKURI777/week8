import React from 'react';

function formatDate(value) {
  if (!value) return 'No due date';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
}

export default function TaskCard({ task, busy, onToggle, onEdit, onDelete }) {
  return (
    <article className={'task-card' + (task.isCompleted ? ' is-done' : '')}>
      <div className="card-top">
        <span className={'status ' + (task.isCompleted ? 'done' : '')}><span />{task.isCompleted ? 'Completed' : 'Open'}</span>
        <label className="check-label"><input type="checkbox" checked={task.isCompleted} disabled={busy} onChange={() => onToggle(task)} /> <span>Done</span></label>
      </div>
      <h3>{task.title}</h3>
      <p className="description">{task.description || 'No description added.'}</p>
      <div className="card-bottom">
        <span className="date"><span aria-hidden="true">◷</span> {formatDate(task.dueDate)}</span>
        <div className="card-actions">
          <button type="button" onClick={() => onEdit(task)} disabled={busy}>Edit</button>
          <button type="button" className="delete" onClick={() => onDelete(task)} disabled={busy}>Delete</button>
        </div>
      </div>
    </article>
  );
}
