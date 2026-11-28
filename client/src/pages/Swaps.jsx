import { useState } from 'react';
import { api } from '../api/client.js';
import useApi from '../components/useApi.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Swaps() {
  const { user } = useAuth();
  const { data, error, reload } = useApi('/swaps');
  const [actionError, setActionError] = useState('');

  async function act(id, action) {
    setActionError('');
    try {
      await api(`/swaps/${id}/${action}`, { method: 'PATCH' });
    } catch (err) {
      setActionError(err.message);
    }
    reload();
  }

  return (
    <>
      <h2>My swaps</h2>
      {(error || actionError) && <p className="error">{error || actionError}</p>}
      {!data && !error && <p>Loading...</p>}
      {data?.length === 0 && <p>No swap requests yet.</p>}
      {data?.map((swap) => {
        const sent = swap.from._id === user._id;
        const other = sent ? swap.to : swap.from;
        const teach = sent ? swap.skillOffered : swap.skillWanted;
        const learn = sent ? swap.skillWanted : swap.skillOffered;

        return (
          <article className="card" key={swap._id}>
            <h3>{sent ? 'To' : 'From'} {other.name} <span className={`status ${swap.status}`}>{swap.status}</span></h3>
            <p>You teach <strong>{teach.name}</strong> and learn <strong>{learn.name}</strong>.</p>
            {swap.message && <p>"{swap.message}"</p>}
            {other.email && <p>Contact: <a href={`mailto:${other.email}`}>{other.email}</a></p>}

            {swap.status === 'pending' && !sent && (
              <div className="row">
                <button onClick={() => act(swap._id, 'accept')}>Accept</button>
                <button className="danger" onClick={() => act(swap._id, 'reject')}>Reject</button>
              </div>
            )}
            {swap.status === 'accepted' && (
              <button onClick={() => act(swap._id, 'complete')}>Mark session completed</button>
            )}
            {swap.status === 'completed' && (
              swap.feedbackGiven
                ? <p className="success">You have given feedback.</p>
                : <FeedbackForm swapId={swap._id} onDone={reload} />
            )}
          </article>
        );
      })}
    </>
  );
}

function FeedbackForm({ swapId, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      await api('/feedback', { method: 'POST', body: { swapId, rating, comment } });
      onDone();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <label>Rating
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <label>Comment<textarea value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} /></label>
      {error && <p className="error">{error}</p>}
      <button>Submit feedback</button>
    </form>
  );
}
