import { useState } from 'react';
import { api } from '../api/client.js';
import useApi from '../components/useApi.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const me = useApi('/users/me');
  const skills = useApi('/skills');
  const error = me.error || skills.error;

  if (error) return <p className="error">{error}</p>;
  if (!me.data || !skills.data) return <p>Loading...</p>;
  return <ProfileForm profile={me.data} skills={skills.data} />;
}

function ProfileForm({ profile, skills }) {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: profile.name,
    bio: profile.bio,
    skillsOffered: profile.skillsOffered.map((s) => s._id),
    skillsWanted: profile.skillsWanted.map((s) => s._id),
  });
  const [status, setStatus] = useState({ message: '', error: false });

  function toggle(field, id) {
    const list = form[field];
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    setForm({ ...form, [field]: next });
  }

  async function submit(e) {
    e.preventDefault();
    try {
      const saved = await api('/users/me', { method: 'PUT', body: form });
      setUser({ ...user, name: saved.name });
      setStatus({ message: 'Profile saved', error: false });
    } catch (err) {
      setStatus({ message: err.message, error: true });
    }
  }

  const picker = (title, field, other) => (
    <fieldset>
      <legend>{title}</legend>
      {skills.map((s) => (
        <label className="check" key={s._id}>
          <input type="checkbox" checked={form[field].includes(s._id)}
            disabled={form[other].includes(s._id)} onChange={() => toggle(field, s._id)} />
          {s.name}
        </label>
      ))}
    </fieldset>
  );

  return (
    <form className="card" onSubmit={submit}>
      <h2>My profile</h2>
      <label>Name
        <input value={form.name} maxLength={60} required
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </label>
      <label>Bio
        <textarea value={form.bio} maxLength={300}
          onChange={(e) => setForm({ ...form, bio: e.target.value })} />
      </label>
      {picker('Skills I can teach', 'skillsOffered', 'skillsWanted')}
      {picker('Skills I want to learn', 'skillsWanted', 'skillsOffered')}
      {status.message && <p className={status.error ? 'error' : 'success'}>{status.message}</p>}
      <button>Save</button>
    </form>
  );
}
