import { useEffect, useState } from 'react';
import { reportApi, emergencyApi } from '../api/endpoints';

export default function StaffTasks() {
  const [reports, setReports] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = async () => {
    setError('');
    try {
      const [repRes, emgRes] = await Promise.allSettled([
        reportApi.assigned(),
        emergencyApi.assigned()
      ]);
      if (repRes.status === 'fulfilled') setReports(repRes.value.data || []);
      if (emgRes.status === 'fulfilled') setEmergencies(emgRes.value.data || []);
    } catch (err) {
      setError('Could not load assigned tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const updateReportStatus = async (id, status) => {
    try {
      await reportApi.updateStatus(id, status);
      loadTasks();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update report status');
    }
  };

  const updateEmergencyStatus = async (id, status) => {
    try {
      await emergencyApi.updateStatus(id, status);
      loadTasks();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update emergency status');
    }
  };

  if (loading) return <div className="card">Loading assigned tasks...</div>;

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <div className="card">
          <small style={{ color: 'var(--muted)' }}>Assigned Hazard Reports</small>
          <strong style={{ display: 'block', fontSize: 24 }}>{reports.length}</strong>
        </div>
        <div className="card">
          <small style={{ color: 'var(--muted)' }}>Assigned SOS / Emergencies</small>
          <strong style={{ display: 'block', fontSize: 24 }}>{emergencies.length}</strong>
        </div>
        <div className="card">
          <small style={{ color: 'var(--muted)' }}>Resolved Reports</small>
          <strong style={{ display: 'block', fontSize: 24 }}>
            {reports.filter((r) => r.status === 'resolved').length}
          </strong>
        </div>
      </div>

      {error && <p style={{ color: 'var(--danger)', marginTop: 12 }}>{error}</p>}

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Assigned Road Hazard Reports</h3>
        {reports.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>No hazard reports assigned to you yet.</p>
        ) : (
          reports.map((r) => (
            <div key={r.id} style={{ borderBottom: '1px solid var(--line)', padding: '14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <b style={{ fontSize: 14 }}>#{r.id} — {r.category.replace('_', ' ').toUpperCase()}</b>
                <p style={{ margin: '4px 0', fontSize: 13 }}>{r.description}</p>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Coordinates: {r.latitude}, {r.longitude} {r.severity ? `• Severity: ${r.severity}` : ''}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`status ${r.status}`}>{r.status.replace('_', ' ')}</span>
                <select
                  value={r.status}
                  onChange={(e) => updateReportStatus(r.id, e.target.value)}
                  style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '6px 10px', fontSize: 13 }}
                >
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Assigned Emergency / SOS Requests</h3>
        {emergencies.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>No emergency requests assigned to you.</p>
        ) : (
          emergencies.map((em) => (
            <div key={em.id} style={{ borderBottom: '1px solid var(--line)', padding: '14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <b style={{ fontSize: 14 }}>#{em.tracking_code} — {em.emergency_type.toUpperCase()}</b>
                <p style={{ margin: '4px 0', fontSize: 13 }}>{em.description || 'Emergency assistance needed'}</p>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Contact: {em.guest_name || 'Citizen'} ({em.guest_phone || 'Registered User'})
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`status ${em.status}`}>{em.status}</span>
                <select
                  value={em.status}
                  onChange={(e) => updateEmergencyStatus(em.id, e.target.value)}
                  style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '6px 10px', fontSize: 13 }}
                >
                  <option value="pending">Pending</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}