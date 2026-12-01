import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reportApi } from '../api/endpoints';

export default function MyReports() {
  const [reports, setReports] = useState([]);
  const [feedbackFor, setFeedbackFor] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const load = () => reportApi.mine().then(({ data }) => setReports(data));
  useEffect(() => { load(); }, []);

  const counts = {
    total: reports.length,
    under_review: reports.filter((r) => r.status === 'under_review').length,
    in_progress: reports.filter((r) => r.status === 'in_progress').length,
    resolved: reports.filter((r) => r.status === 'resolved').length
  };

  const submitFeedback = async (id) => {
    await reportApi.feedback(id, rating, comment);
    setFeedbackFor(null);
    setComment('');
    load();
  };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <div className="card"><small style={{ color: 'var(--muted)' }}>Total submitted</small><strong style={{ display: 'block', fontSize: 24 }}>{counts.total}</strong></div>
        <div className="card"><small style={{ color: 'var(--muted)' }}>Under review</small><strong style={{ display: 'block', fontSize: 24 }}>{counts.under_review}</strong></div>
        <div className="card"><small style={{ color: 'var(--muted)' }}>In progress</small><strong style={{ display: 'block', fontSize: 24 }}>{counts.in_progress}</strong></div>
        <div className="card"><small style={{ color: 'var(--muted)' }}>Resolved</small><strong style={{ display: 'block', fontSize: 24 }}>{counts.resolved}</strong></div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>My reports</h3>
          <Link to="/report" className="btn btn-primary" style={{ textDecoration: 'none' }}>+ New report</Link>
        </div>

        {reports.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>You haven't submitted any reports yet.</p>}

        {reports.map((r) => (
          <div key={r.id} style={{ borderBottom: '1px solid var(--line)', padding: '12px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <b style={{ fontSize: 13.5 }}>#{r.id} — {r.category.replace('_', ' ')}</b>
                <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--muted)' }}>{r.vote_count} confirmation(s)</p>
              </div>
              <span className={`status ${r.status}`}>{r.status.replace('_', ' ')}</span>
            </div>

            {r.status === 'resolved' && (
              feedbackFor === r.id ? (
                <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <select value={rating} onChange={(e) => setRating(Number(e.target.value))} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '6px 8px' }}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                  </select>
                  <input placeholder="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)}
                    style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '6px 10px', flex: 1 }} />
                  <button className="btn btn-primary" onClick={() => submitFeedback(r.id)}>Submit</button>
                  <button className="btn" onClick={() => setFeedbackFor(null)}>Cancel</button>
                </div>
              ) : (
                <button className="btn" style={{ marginTop: 10 }} onClick={() => setFeedbackFor(r.id)}>★ Rate resolution</button>
              )
            )}
          </div>
        ))}
      </div>
    </>
  );
}
