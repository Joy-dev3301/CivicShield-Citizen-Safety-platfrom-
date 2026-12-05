import { useEffect, useState } from 'react';
import { bloodApi } from '../api/endpoints';

export default function BloodDisputes() {
  const [disputes, setDisputes] = useState([]);

  const load = () => { bloodApi.listDisputed().then(({ data }) => setDisputes(data)); };
  useEffect(() => { load(); }, []);

  const resolve = async (id, approve) => {
    const note = prompt(`Note for this resolution (${approve ? 'approve' : 'reject'}):`) || '';
    await bloodApi.resolveDispute(id, approve, note);
    load();
  };

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Blood Donation Disputes</h3>
      {disputes.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>No disputes pending.</p>}
      {disputes.map((d) => (
        <div key={d.id} style={{ borderBottom: '1px solid var(--line)', padding: '12px 0' }}>
          <b style={{ fontSize: 13.5 }}>{d.blood_group} · {d.hospital_name}</b>
          <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '4px 0' }}>
            Requester: {d.requester_name} · Donor: {d.donor_name}
          </p>
          {d.admin_resolution_note && <p style={{ fontSize: 12, margin: '4px 0' }}>Note: {d.admin_resolution_note}</p>}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button className="btn btn-primary" onClick={() => resolve(d.id, true)}>Approve (it happened)</button>
            <button className="btn btn-danger" onClick={() => resolve(d.id, false)}>Reject (it didn't)</button>
          </div>
        </div>
      ))}
    </div>
  );
}
