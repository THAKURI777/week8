import React, { useState } from 'react';

export default function TaskForm({ task, busy, onSave, onClose }) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [dueDate, setDueDate] = useState(task?.dueDate?.slice(0, 10) || '');
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || cleanTitle.length > 100) {
      setError('Enter a title of 1 to 100 characters.');
      return;
    }
    setError('');
    onSave({ title: cleanTitle, description: description.trim() || null, dueDate: dueDate || null });
  }

  return (
    <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="form-heading"
        onKeyDown={(event) => { if (event.key === 'Escape' && !busy) onClose(); }}>
        <div className="dialog-top">
          <div><p className="eyebrow">TASK DETAILS</p><h2 id="form-heading">{task ? 'Edit task' : 'Create a task'}</h2></div>
          <button className="icon-button" type="button" onClick={onClose} disabled={busy} aria-label="Close form">×</button>
        </div>
        <form onSubmit={submit}>
          <label>Title<input autoFocus required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to be done?" /></label>
          <label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Add a few details" /></label>
          <label>Due date<input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
          {error && <p role="alert" className="form-error">{error}</p>}
          <div className="dialog-actions">
            <button className="secondary" type="button" onClick={onClose} disabled={busy}>Cancel</button>
            <button className="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
