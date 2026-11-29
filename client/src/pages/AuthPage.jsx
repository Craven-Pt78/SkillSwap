import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// One component for both login and register
export default function AuthPage({ mode }) {
  const { user, login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await (isRegister ? register(form) : login(form));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{isRegister ? 'Create account' : 'Welcome back'}</h2>
      {isRegister && (
        <label>Name<input name="name" value={form.name} onChange={change} maxLength={60} required /></label>
      )}
      <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
      <label>Password
        <input type="password" name="password" value={form.password} onChange={change}
          minLength={isRegister ? 8 : undefined} required />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{isRegister ? 'Register' : 'Login'}</button>
      <p>
        {isRegister
          ? <>Have an account? <Link to="/login">Login</Link></>
          : <>New here? <Link to="/register">Register</Link></>}
      </p>
    </form>
  );
}
