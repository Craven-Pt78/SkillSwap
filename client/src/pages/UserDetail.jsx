import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import useApi from '../components/useApi.js';
import { Rating, SkillTags } from '../components/UserCard.jsx';

export default function UserDetail() {
  const { id } = useParams();
  const person = useApi(`/users/${id}`);
  const me = useApi('/users/me');
  const error = person.error || me.error;

  if (error) return <p className="error">{error}</p>;
  if (!person.data || !me.data) return <p>Loading...</p>;

  const { user, feedback } = person.data;

  return (
    <>
      <section className="card">
        <h2>{user.name}</h2>
        <Rating user={user} />
        <p>{user.bio}</p>
        <p><strong>Teaches:</strong> <SkillTags skills={user.skillsOffered} /></p>
        <p><strong>Wants:</strong> <SkillTags skills={user.skillsWanted} /></p>
      </section>

      {user._id !== me.data._id && (
        <RequestForm key={user._id} target={user} mySkills={me.data.skillsOffered} />
      )}

      <h3>Feedback</h3>
      {feedback.length === 0 && <p>No feedback yet.</p>}
      {feedback.map((f) => (
        <article className="card" key={f._id}>
          <strong>{'★'.repeat(f.rating)}</strong> from {f.from?.name}
          <p>{f.comment}</p>
        </article>
      ))}
    </>
  );
}

function RequestForm({ target, mySkills }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ skillOffered: '', skillWanted: '', message: '' });
  const [error, setError] = useState('');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  if (!mySkills.length) {
    return <p>Add a skill you can teach in your <Link to="/profile">profile</Link> to send a request.</p>;
  }
  if (!target.skillsOffered.length) return <p>This person has not added any skills to teach.</p>;

  async function submit(e) {
    e.preventDefault();
    try {
      await api('/swaps', { method: 'POST', body: { ...form, to: target._id } });
      navigate('/swaps');
    } catch (err) {
      setError(err.message);
    }
  }

  const select = (label, name, options) => (
    <label>{label}
      <select name={name} value={form[name]} onChange={change} required>
        <option value="">Choose a skill</option>
        {options.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
      </select>
    </label>
  );

  return (
    <form className="card" onSubmit={submit}>
      <h3>Send a swap request</h3>
      {select('I will teach', 'skillOffered', mySkills)}
      {select('I want to learn', 'skillWanted', target.skillsOffered)}
      <label>Message<textarea name="message" value={form.message} onChange={change} maxLength={300} /></label>
      {error && <p className="error">{error}</p>}
      <button>Send request</button>
    </form>
  );
}
