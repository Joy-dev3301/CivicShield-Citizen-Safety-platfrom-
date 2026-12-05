import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bloodApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function BloodRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [bloodGroup, setBloodGroup] = useState('');
  const [urgency, setUrgency] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    bloodApi.listPublic({ blood_group: bloodGroup || undefined, urgency: urgency || undefined })
      .then(({ data }) => setRequests(data));
  };
  useEffect(() => { load(); }, [bloodGroup, urgency]);

  const expressInterest = async (id) => {
    try {
      await bloodApi.expressInterest(id);
      setMsg('Interest sent! The requester will see you in their donor list.');
      load();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not express interest');
    }
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <h3 style={{ margin: 0 }}>Blood Requests</h3>
          <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>Zone, blood group, and urgency — no patient details are ever shown publicly</span>
        </div>
        {user && <Link to="/blood/new" className="btn btn-primary" style={{ textDecoration: 'none' }}>+ Request Blood</Link>}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <select className="select-lang" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
          <option value="">All blood groups</option>
          {GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select className="select-lang" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
          <option value="">All urgency</option>
          <option value="critical">Critical</option>
          <option value="urgent">Urgent</option>
          <option value="normal">Normal</option>
        </select>
      </div>

      {msg && <div style={{ background: 'var(--teal-light)', color: 'var(--teal-dark)', padding: 10, borderRadius: 10, fontSize: 12.5, marginBottom: 14 }}>{msg}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {requests.map((r) => (
          <div key={r.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--danger)' }}>{r.blood_group}</span>
                <span style={{ marginLeft: 10, fontSize: 11.5, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: r.urgency === 'critical' ? 'var(--danger-light)' : r.urgency === 'urgent' ? 'var(--warning-light)' : 'var(--teal-light)', color: r.urgency === 'critical' ? 'var(--danger)' : r.urgency === 'urgent' ? 'var(--warning)' : 'var(--teal-dark)' }}>
                  {r.urgency}
                </span>
              </div>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>{r.units_needed} unit(s)</span>
            </div>
            <p style={{ fontSize: 13.5, margin: '10px 0 2px' }}>{r.hospital_name}</p>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>{r.district_name || 'Location not specified'}{r.needed_by_date ? ` · by ${r.needed_by_date.slice(0, 10)}` : ''}</p>
            {user && user.role === 'citizen' && user.id !== r.requester_user_id && (
              <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => expressInterest(r.id)}>I Can Donate</button>
            )}
          </div>
        ))}
        {requests.length === 0 && <p style={{ color: 'var(--muted)' }}>No open blood requests right now.</p>}
      </div>
    </>
  );
}
