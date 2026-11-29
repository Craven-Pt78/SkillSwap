import { useState } from 'react';
import { api } from '../api/client.js';
import useApi from '../components/useApi.js';

export default function Admin() {
  const stats = useApi('/admin/stats');
  const users = useApi('/admin/users');
  const skills = useApi('/skills');
  const [form, setForm] = useState({ name: '', category: '' });
  const [actionError, setActionError] = useState('');
  const error = actionError || stats.error || users.error || skills.error;

  // Runs a change, then reloads all lists
  async function run(path, options) {
    setActionError('');
    try {
      await api(path, options);
      stats.reload();
      users.reload();
      skills.reload();
      return true;
    } catch (err) {
      setActionError(err.message);
      return false;
    }
  }

  async function addSkill(e) {
    e.preventDefault();
    if (await run('/admin/skills', { method: 'POST', body: form })) {
      setForm({ name: '', category: '' });
    }
  }

  function remove(path, name) {
    if (window.confirm(`Delete ${name}?`)) run(path, { method: 'DELETE' });
  }

  return (
    <>
      <h2>Admin dashboard</h2>
      {error && <p className="error">{error}</p>}

      <div className="grid">
        {stats.data && Object.entries(stats.data).map(([label, value]) => (
          <div className="card" key={label}><h3>{value}</h3><span>{label}</span></div>
        ))}
      </div>

      <section className="card">
        <h3>Skills</h3>
        <form className="row" onSubmit={addSkill}>
          <input placeholder="Skill name" aria-label="Skill name" value={form.name} required maxLength={50}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Category" aria-label="Category" value={form.category} maxLength={40}
            onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <button>Add</button>
        </form>
        <ul>
          {skills.data?.map((s) => (
            <li key={s._id}>
              <span>{s.name} <span className="muted">{s.category}</span></span>
              <button className="danger" onClick={() => remove(`/admin/skills/${s._id}`, s.name)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3>Users</h3>
        <ul>
          {users.data?.map((u) => (
            <li key={u._id}>
              <span>{u.name} <span className="muted">{u.email} ({u.role})</span></span>
              {u.role !== 'admin' && (
                <button className="danger" onClick={() => remove(`/admin/users/${u._id}`, u.name)}>Delete</button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
