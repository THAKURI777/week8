import React, { useEffect, useState } from 'react';
import { session, tasksApi } from './api';
import AuthForm from './components/AuthForm';
import TaskCard from './components/TaskCard';
import TaskForm from './components/TaskForm';

const filters = ['All', 'Open', 'Completed'];

function Skeletons() {
  return <div className="grid" aria-label="Loading tasks" role="status">
    {[0, 1, 2].map((n) => <div className="skeleton" key={n}><i /><i /><i /></div>)}
  </div>;
}

export default function App() {
  const [user, setUser] = useState(() => session.getUser());
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null);
      setTasks([]);
      setNotice({ type: 'error', text: 'Your session expired. Please log in again.' });
    }
    window.addEventListener('daymark:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('daymark:unauthorized', handleUnauthorized);
  }, []);

  async function load() {
    if (!session.getToken()) return;
    setLoading(true);
    setLoadError(false);
    try {
      const data = await tasksApi.list();
      setTasks(data);
    } catch (error) {
      setLoadError(true);
      setNotice({ type: 'error', text: error.message });
    } finally { setLoading(false); }
  }

  useEffect(() => {
    if (user) load();
  }, [user]);

  function logout() {
    session.clear();
    setUser(null);
    setTasks([]);
    setNotice(null);
  }

  async function save(fields) {
    setBusy(true);
    try {
      const updated = form.task ? await tasksApi.update(form.task.id, fields) : await tasksApi.create(fields);
      setTasks((old) => form.task ? old.map((t) => t.id === updated.id ? updated : t) : [updated, ...old]);
      setNotice({ type: 'success', text: form.task ? 'Task updated.' : 'Task created.' });
      setForm(null);
    } catch (error) { setNotice({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }

  async function toggle(task) {
    setBusy(true);
    try {
      const updated = await tasksApi.update(task.id, { isCompleted: !task.isCompleted });
      setTasks((old) => old.map((t) => t.id === updated.id ? updated : t));
      setNotice({ type: 'success', text: updated.isCompleted ? 'Task marked complete.' : 'Task reopened.' });
    } catch (error) { setNotice({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }

  async function remove() {
    setBusy(true);
    try {
      await tasksApi.remove(deleting.id);
      setTasks((old) => old.filter((t) => t.id !== deleting.id));
      setDeleting(null);
      setNotice({ type: 'success', text: 'Task deleted.' });
    } catch (error) { setNotice({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }

  const completed = tasks.filter((task) => task.isCompleted).length;
  const visible = tasks.filter((task) => filter === 'All' || (filter === 'Completed' ? task.isCompleted : !task.isCompleted));

  return (
    <div className="shell">
      <header className="masthead">
        <div className="brand"><span className="brand-mark" aria-hidden="true">✓</span><span>Daymark</span></div>
        {user ? (
          <div className="user-bar">
            <span className="user-pill">{user.name || user.email}</span>
            <button type="button" className="secondary logout-btn" onClick={logout} disabled={busy}>Log out</button>
          </div>
        ) : (
          <span className="header-label">TASK WORKSPACE</span>
        )}
      </header>

      {!user ? (
        <AuthForm onAuthenticated={(loggedInUser) => { setNotice(null); setUser(loggedInUser); }} />
      ) : (
        <main>
          <section className="intro">
            <div><p className="eyebrow">WORKSPACE / TASKS</p><h1>Task board</h1>
              <p className="subtitle">Keep track of the work ahead, one task at a time.</p></div>
            <button className="primary new-task" onClick={() => setForm({ task: null })} disabled={busy}>＋ New task</button>
          </section>
          <section className="stats" aria-label="Task summary">
            <div><span>Total tasks</span><strong>{tasks.length}</strong></div>
            <div><span>Open tasks</span><strong>{tasks.length - completed}</strong></div>
            <div><span>Completed</span><strong>{completed}</strong></div>
          </section>
          {notice && <div className={'notice ' + notice.type} role={notice.type === 'error' ? 'alert' : 'status'}>
            <span>{notice.text}</span><button onClick={() => setNotice(null)} aria-label="Dismiss notification">×</button>
          </div>}
          <section aria-labelledby="board-heading">
            <div className="board-header">
              <h2 id="board-heading">Your tasks</h2>
              <div className="filters" aria-label="Filter tasks">
                {filters.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
              </div>
            </div>
            {loading ? <Skeletons /> : loadError ? <div className="empty"><h3>Tasks could not be loaded</h3><button className="secondary" onClick={load}>Try again</button></div>
              : visible.length ? <div className="grid">{visible.map((task) => <TaskCard key={task.id} task={task} busy={busy}
                onToggle={toggle} onEdit={(t) => setForm({ task: t })} onDelete={setDeleting} />)}</div>
                : <div className="empty"><h3>No {filter === 'All' ? '' : filter.toLowerCase() + ' '}tasks yet</h3>
                  <p>{filter === 'All' ? 'Create a task to get your board started.' : 'Choose another filter to see your tasks.'}</p>
                  {filter === 'All' && <button className="secondary" onClick={() => setForm({ task: null })}>Create a task</button>}</div>}
          </section>
        </main>
      )}

      {user && form && <TaskForm key={form.task?.id || 'new'} task={form.task} busy={busy} onSave={save} onClose={() => setForm(null)} />}
      {user && deleting && <div className="overlay"><section className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-heading"
        onKeyDown={(e) => { if (e.key === 'Escape' && !busy) setDeleting(null); }}>
        <p className="eyebrow">CONFIRM ACTION</p><h2 id="delete-heading">Delete task?</h2>
        <p>“{deleting.title}” will be removed from the board.</p>
        <div className="dialog-actions"><button autoFocus className="secondary" onClick={() => setDeleting(null)} disabled={busy}>Cancel</button>
          <button className="danger" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : 'Delete task'}</button></div>
      </section></div>}
    </div>
  );
}
