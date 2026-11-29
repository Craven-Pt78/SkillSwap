import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Matches from './pages/Matches.jsx';
import Search from './pages/Search.jsx';
import Profile from './pages/Profile.jsx';
import UserDetail from './pages/UserDetail.jsx';
import Swaps from './pages/Swaps.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const { user } = useAuth();
  const home = user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Matches />;

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/register" element={<AuthPage key="register" mode="register" />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={home} />
          </Route>

          <Route element={<ProtectedRoute role="user" />}>
            <Route path="/search" element={<Search />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/users/:id" element={<UserDetail />} />
            <Route path="/swaps" element={<Swaps />} />
          </Route>

          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/admin" element={<Admin />} />
          </Route>

          <Route path="*" element={<p>Page not found</p>} />
        </Routes>
      </main>
    </>
  );
}
