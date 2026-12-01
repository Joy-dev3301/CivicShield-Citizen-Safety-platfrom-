import { useEffect, useState } from 'react';
import { emergencyApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

const STEPS = ['pending', 'dispatched', 'completed'];

export default function Track() {
  const { user } = useAuth();
  const [mine, setMine] = useState([]);
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // A logged-in citizen can see all of their own SOS requests (with codes) right here.
  useEffect(() => {
    if (user && user.role === 'citizen') {
      emergencyApi.mine().then(({ data }) => setMine(data)).catch(() => {});
    }
  }, [user]);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const { data } = await emergencyApi.track(code, phone);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'No matching request found');
    }
  };

  const currentStepIndex = result ? STEPS.indexOf(result.status) : -1;

  return (
    <>
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Track Emergency / SOS</h3>
      <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>Public status lookup • Code + phone</span>

      <form onSubmit={handleTrack} style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginTop: 16 }}>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="SOS-XXXXXX"
          style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', minWidth: 210 }} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX"
          style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', minWidth: 210 }} />
        <button type="submit" className="btn btn-primary">Track status</button>
      </form>

      <div style={{ marginTop: 17 }}>
        {error && (
          <div style={{ background: 'var(--warning-light)', border: '1px solid #f5e2b4', color: '#8a5c10', padding: '11px 14px', borderRadius: 12, fontSize: 12.5 }}>
            {error}
          </div>
        )}
        {!result && !error && (
          <div style={{ background: 'var(--warning-light)', border: '1px solid #f5e2b4', color: '#8a5c10', padding: '11px 14px', borderRadius: 12, fontSize: 12.5 }}>
            Enter a valid code + phone to view the request timeline.
          </div>
        )}
        {result && (
          <div className="card" style={{ background: '#fbfefd', boxShadow: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0 }}>Request {result.tracking_code}</h3>
                <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>{result.emergency_type}</span>
              </div>
              <span className={`status ${result.status}`}>{result.status}</span>
            </div>

            <div style={{ display: 'flex', marginTop: 18 }}>
              {STEPS.map((step, i) => (
                <div key={step} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%', margin: '0 auto 6px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, color: '#fff',
                    background: i <= currentStepIndex ? 'var(--teal)' : '#e5e7eb'
                  }}>
                    {i <= currentStepIndex ? '✓' : i + 1}
                  </div>
                  <small style={{ fontSize: 11.5, color: 'var(--muted)' }}>{step}</small>
                </div>
              ))}
            </div>

            {result.description && (
              <p style={{ fontSize: 13, marginTop: 16 }}>{result.description}</p>
            )}
          </div>
        )}
      </div>
    </div>

      {user && user.role === 'citizen' && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>My SOS requests</h3>
          {mine.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>You haven't sent any SOS request yet.</p>}
          {mine.map((r) => (
            <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <div>
                <b style={{ fontSize: 13.5 }}>{r.tracking_code}</b>
                <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--muted)' }}>{r.emergency_type} · {new Date(r.created_at).toLocaleString()}</p>
              </div>
              <span className={`status ${r.status}`}>{r.status}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
