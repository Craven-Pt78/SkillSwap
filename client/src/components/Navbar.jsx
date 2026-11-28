import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="brand">SkillSwap</Link>
      <nav>
        {user?.role === 'user' && (
          <>
            <NavLink to="/" end>Matches</NavLink>
            <NavLink to="/search">Search</NavLink>
            <NavLink to="/swaps">My Swaps</NavLink>
            <NavLink to="/profile">Profile</NavLink>
          </>
        )}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        {user ? (
          <button className="secondary" onClick={logout}>Logout</button>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
