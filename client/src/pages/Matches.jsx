import { Link } from 'react-router-dom';
import useApi from '../components/useApi.js';
import UserCard from '../components/UserCard.jsx';

export default function Matches() {
  const { data, error } = useApi('/users/matches');

  return (
    <>
      <h2>Perfect matches</h2>
      <p>People who teach what you want and want what you teach.</p>
      {error && <p className="error">{error}</p>}
      {!data && !error && <p>Loading...</p>}
      {data?.length === 0 && (
        <p>No matches yet. Add skills in your <Link to="/profile">profile</Link> or <Link to="/search">search</Link>.</p>
      )}
      <div className="grid">
        {data?.map((u) => <UserCard key={u._id} user={u} />)}
      </div>
    </>
  );
}
