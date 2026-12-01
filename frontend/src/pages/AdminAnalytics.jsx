import { useEffect, useState } from 'react';
import { analyticsApi } from '../api/endpoints';

export default function AdminAnalytics() {
  const [overview, setOverview] = useState(null);
  const [byDistrict, setByDistrict] = useState([]);
  const [byCategory, setByCategory] = useState([]);
  const [staffPerf, setStaffPerf] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const [ov, dist, cat, staff] = await Promise.all([
          analyticsApi.overview(),
          analyticsApi.byDistrict(),
          analyticsApi.byCategory(),
          analyticsApi.staffPerformance()
        ]);
        setOverview(ov.data);
        setByDistrict(dist.data || []);
        setByCategory(cat.data || []);
        setStaffPerf(staff.data || []);
      } catch (err) {
        console.error('Analytics load error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) return <div className="card">Loading analytics dashboard...</div>;

  return (
    <>
      {overview && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <div className="card">
            <small style={{ color: 'var(--muted)' }}>Total Hazard Reports</small>
            <strong style={{ display: 'block', fontSize: 24 }}>{overview.totalReports}</strong>
          </div>
          <div className="card">
            <small style={{ color: 'var(--muted)' }}>Resolved Reports</small>
            <strong style={{ display: 'block', fontSize: 24, color: 'var(--teal)' }}>{overview.resolvedReports}</strong>
          </div>
          <div className="card">
            <small style={{ color: 'var(--muted)' }}>Pending Reports</small>
            <strong style={{ display: 'block', fontSize: 24, color: 'var(--danger)' }}>{overview.pendingReports}</strong>
          </div>
          <div className="card">
            <small style={{ color: 'var(--muted)' }}>Emergency Requests</small>
            <strong style={{ display: 'block', fontSize: 24 }}>{overview.totalEmergencies}</strong>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginTop: 16 }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Reports by Category</h3>
          {byCategory.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>No category data available.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
                  <th style={{ padding: '8px 4px' }}>Category</th>
                  <th style={{ padding: '8px 4px' }}>Total</th>
                  <th style={{ padding: '8px 4px' }}>Resolved</th>
                </tr>
              </thead>
              <tbody>
                {byCategory.map((c) => (
                  <tr key={c.category} style={{ borderBottom: '1px solid var(--line)' }}>
                    <td style={{ padding: '8px 4px', textTransform: 'capitalize' }}>{c.category.replace('_', ' ')}</td>
                    <td style={{ padding: '8px 4px', fontWeight: 600 }}>{c.total}</td>
                    <td style={{ padding: '8px 4px', color: 'var(--teal)' }}>{c.resolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Top Districts by Reports</h3>
          {byDistrict.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>No district data available.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
                  <th style={{ padding: '8px 4px' }}>District</th>
                  <th style={{ padding: '8px 4px' }}>Reports</th>
                </tr>
              </thead>
              <tbody>
                {byDistrict.map((d, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--line)' }}>
                    <td style={{ padding: '8px 4px' }}>{d.district_name || 'Unknown'}</td>
                    <td style={{ padding: '8px 4px', fontWeight: 600 }}>{d.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Staff Performance</h3>
        {staffPerf.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>No staff performance records yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
                <th style={{ padding: '8px 4px' }}>Staff Name</th>
                <th style={{ padding: '8px 4px' }}>Email</th>
                <th style={{ padding: '8px 4px' }}>Assigned</th>
                <th style={{ padding: '8px 4px' }}>Resolved</th>
              </tr>
            </thead>
            <tbody>
              {staffPerf.map((s) => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: '8px 4px', fontWeight: 600 }}>{s.name}</td>
                  <td style={{ padding: '8px 4px', color: 'var(--muted)' }}>{s.email}</td>
                  <td style={{ padding: '8px 4px' }}>{s.assigned_count}</td>
                  <td style={{ padding: '8px 4px', color: 'var(--teal)', fontWeight: 600 }}>{s.resolved_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}