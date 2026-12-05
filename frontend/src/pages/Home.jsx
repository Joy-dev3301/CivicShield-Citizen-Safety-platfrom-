import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reportApi } from '../api/endpoints';

export default function Home() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportApi.listPublic().then(({ data }) => setReports(data)).finally(() => setLoading(false));
  }, []);

  const total = reports.length;
  const resolved = reports.filter((r) => r.status === 'resolved').length;
  const pending = reports.filter((r) => r.status === 'pending' || r.status === 'under_review').length;
  const resolvedPct = total ? Math.round((resolved / total) * 100) : 0;
  const latest = reports.slice(0, 4);

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <div className="card">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--teal-light)', color: 'var(--teal-dark)', fontSize: 11.5, fontWeight: 700, padding: '5px 12px', borderRadius: 20 }}>
            <i style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--teal-dark)', display: 'inline-block' }} />
            Live safety platform
          </span>
          <h1 style={{ fontSize: 26, margin: '14px 0 10px', lineHeight: 1.25 }}>
            Report problems.<br />Connect people to emergency help.
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 13.5, maxWidth: 520 }}>
            CivicShield brings road hazard reporting, SOS, emergency services, public safety maps
            and transparent response tracking into one platform.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <Link to="/report" className="btn btn-primary" style={{ textDecoration: 'none' }}>+ Report a Hazard</Link>
            <Link to="/map" className="btn" style={{ textDecoration: 'none' }}>Explore Safety Map</Link>
            <Link to="/directory" className="btn" style={{ textDecoration: 'none' }}>Emergency Services</Link>
          </div>
        </div>

        <div style={{ background: 'linear-gradient(160deg, var(--teal-dark), #083c30)', color: '#fff', borderRadius: 14, padding: 26 }}>
          <h3 style={{ margin: '0 0 8px' }}>Need urgent help?</h3>
          <p style={{ color: '#cfe9df', fontSize: 12.5, lineHeight: 1.5 }}>
            Guest users can send SOS with only name + phone. No account is required.
          </p>
          <Link to="/sos" className="btn btn-danger" style={{ textDecoration: 'none', display: 'inline-block', marginTop: 10 }}>
            🚨 Send SOS
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 16 }}>
        <div className="card"><small style={{ color: 'var(--muted)' }}>Open reports</small><strong style={{ display: 'block', fontSize: 26, marginTop: 6 }}>{loading ? '-' : total}</strong></div>
        <div className="card"><small style={{ color: 'var(--muted)' }}>Resolved</small><strong style={{ display: 'block', fontSize: 26, marginTop: 6 }}>{loading ? '-' : `${resolvedPct}%`}</strong></div>
        <div className="card"><small style={{ color: 'var(--muted)' }}>Pending review</small><strong style={{ display: 'block', fontSize: 26, marginTop: 6 }}>{loading ? '-' : pending}</strong></div>
        <div className="card"><small style={{ color: 'var(--muted)' }}>Community votes</small><strong style={{ display: 'block', fontSize: 26, marginTop: 6 }}>{loading ? '-' : reports.reduce((s, r) => s + Number(r.vote_count || 0), 0)}</strong></div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>Latest activity</h3>
          <Link to="/map" className="btn">View all</Link>
        </div>
        {latest.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>No reports yet — be the first to report a hazard.</p>}
        {latest.map((r) => (
          <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
            <span style={{ fontSize: 13 }}>{r.category.replace('_', ' ')} · report #{r.id}</span>
            <span className={`status ${r.status}`}>{r.status.replace('_', ' ')}</span>
          </div>
        ))}
      </div>
    </>
  );
}
