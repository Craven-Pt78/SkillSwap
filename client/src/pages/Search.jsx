import { useSearchParams } from 'react-router-dom';
import useApi from '../components/useApi.js';
import UserCard from '../components/UserCard.jsx';

export default function Search() {
  // The search text lives in the URL, so Back and refresh keep it
  const [params, setParams] = useSearchParams();
  const skill = params.get('skill') || '';
  const { data, error } = useApi(`/users/search?skill=${encodeURIComponent(skill)}`);

  function submit(e) {
    e.preventDefault();
    const text = new FormData(e.target).get('skill').trim();
    setParams(text ? { skill: text } : {});
  }

  return (
    <>
      <h2>Find people by skill</h2>
      <form className="row" onSubmit={submit} key={skill}>
        <input name="skill" defaultValue={skill} placeholder="e.g. Guitar" aria-label="Skill" />
        <button>Search</button>
      </form>
      {error && <p className="error">{error}</p>}
      {!data && !error && <p>Loading...</p>}
      {data?.length === 0 && <p>Nobody found.</p>}
      <div className="grid">
        {data?.map((u) => <UserCard key={u._id} user={u} />)}
      </div>
    </>
  );
}
