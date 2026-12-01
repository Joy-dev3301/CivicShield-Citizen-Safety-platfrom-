import { useEffect, useState } from 'react';
import { authApi, userApi, reportApi } from '../api/endpoints';

export default function Management() {
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [createdInfo, setCreatedInfo] = useState(null);
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [uRes, rRes] = await Promise.all([
        userApi.list(),
        reportApi.listAdminMap()
      ]);
      setUsers(uRes.data || []);
      setReports(rRes.data || []);
    } catch (err) {
      console.error('Management load error:', err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setError('');
    setCreatedInfo(null);
    if (!staffName.trim() || !staffEmail.trim()) return;

    try {
      const { data } = await authApi.createStaff(staffName.trim(), staffEmail.trim());
      setCreatedInfo(data);
      setStaffName('');
      setStaffEmail('');
      loadAll();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create staff account');
    }
  };

  const toggleUserStatus = async (user) => {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active';
    await userApi.setStatus(user.id, nextStatus);
    loadAll();
  };

  const handleAssignReport = async (reportId, staffId) => {
    if (!staffId) return;
    await reportApi.assign(reportId, Number(staffId));
    loadAll();
  };

  const activeStaff = users.filter((u) => u.role === 'staff' && u.status === 'active');

  return (
    <>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Create New Staff Account</h3>
        <form onSubmit={handleCreateStaff} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input
            placeholder="Staff Full Name"
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
            style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '9px 12px', flex: 1, minWidth: 200 }}
            required
          />
          <input
            type="email"
            placeholder="Staff Email"
            value={staffEmail}
            onChange={(e) => setStaffEmail(e.target.value)}
            style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '9px 12px', flex: 1, minWidth: 200 }}
            required
          />
          <button type="submit" className="btn btn-primary">+ Create Staff</button>
        </form>

        {error && <p style={{ color: 'var(--danger)', fontSize: 13, marginTop: 10 }}>{error}</p>}

        {createdInfo && (
          <div style={{ marginTop: 12, padding: 12, background: 'var(--teal-light)', borderRadius: 10, fontSize: 13 }}>
            <b>Staff Created!</b> Email: <code>{createdInfo.email}</code> | Temporary Password:{' '}
            <code>{createdInfo.temporaryPassword}</code> (Save this now, it will only be shown once)
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Assign Pending Hazard Reports to Staff</h3>
        {reports.filter((r) => r.status !== 'resolved').length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>All reports are resolved!</p>
        ) : (
          reports
            .filter((r) => r.status !== 'resolved')
            .map((r) => (
              <div key={r.id} style={{ borderBottom: '1px solid var(--line)', padding: '12px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <b>#{r.id} — {r.category.replace('_', ' ')}</b>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>{r.description}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className={`status ${r.status}`}>{r.status.replace('_', ' ')}</span>
                  <select
                    defaultValue=""
                    onChange={(e) => handleAssignReport(r.id, e.target.value)}
                    style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '6px 10px', fontSize: 13 }}
                  >
                    <option value="">Assign to staff...</option>
                    {activeStaff.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                    ))}
                  </select>
                </div>
              </div>
            ))
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>User & Staff Directory</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
              <th style={{ padding: '8px 4px' }}>Name</th>
              <th style={{ padding: '8px 4px' }}>Email</th>
              <th style={{ padding: '8px 4px' }}>Role</th>
              <th style={{ padding: '8px 4px' }}>Status</th>
              <th style={{ padding: '8px 4px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '8px 4px', fontWeight: 600 }}>{u.name}</td>
                <td style={{ padding: '8px 4px', color: 'var(--muted)' }}>{u.email}</td>
                <td style={{ padding: '8px 4px', textTransform: 'capitalize' }}>{u.role}</td>
                <td style={{ padding: '8px 4px' }}>
                  <span className={`status ${u.status === 'active' ? 'resolved' : 'pending'}`}>{u.status}</span>
                </td>
                <td style={{ padding: '8px 4px' }}>
                  {u.role !== 'admin' && (
                    <button className="btn" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => toggleUserStatus(u)}>
                      {u.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}