import { Link } from 'react-router-dom';

export function SkillTags({ skills }) {
  if (!skills.length) return <span className="muted">None yet</span>;
  return skills.map((s) => <span className="tag" key={s._id}>{s.name}</span>);
}

export function Rating({ user }) {
  if (!user.ratingCount) return <span className="muted">No ratings yet</span>;
  return <span>★ {user.averageRating} ({user.ratingCount})</span>;
}

export default function UserCard({ user }) {
  return (
    <article className="card">
      <h3>{user.name}</h3>
      <Rating user={user} />
      <p>{user.bio}</p>
      <p><strong>Teaches:</strong> <SkillTags skills={user.skillsOffered} /></p>
      <p><strong>Wants:</strong> <SkillTags skills={user.skillsWanted} /></p>
      <Link className="button" to={`/users/${user._id}`}>View and request swap</Link>
    </article>
  );
}
