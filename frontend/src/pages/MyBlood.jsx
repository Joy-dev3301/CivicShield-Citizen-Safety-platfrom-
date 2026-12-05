import { useEffect, useState } from 'react';
import { bloodApi, rewardApi } from '../api/endpoints';

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const TABS = ['My Requests', 'My Donor Activity', 'Rewards'];

function RequestDonors({ request, onChange }) {
  const [donors, setDonors] = useState([]);
  const [open, setOpen] = useState(false);

  const load = () => bloodApi.listDonors(request.id).then(({ data }) => setDonors(data));
  useEffect(() => { if (open) load(); }, [open]);

  const select = async (interestId) => {
    await bloodApi.selectDonor(request.id, interestId);
    load();
    onChange();
  };

  return (
    <div style={{ marginTop: 8 }}>
      <button className="btn" onClick={() => setOpen((v) => !v)}>{open ? 'Hide' : 'View'} interested donors</button>
      {open && (
        <div style={{ marginTop: 8 }}>
          {donors.length === 0 && <p style={{ fontSize: 12.5, color: 'var(--muted)' }}>No one has shown interest yet.</p>}
          {donors.map((d) => (
            <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
              <span style={{ fontSize: 13 }}>
                {d.donor_name} · {d.blood_group || '—'} {d.status === 'selected' && d.donor_phone && <b> · {d.donor_phone}</b>}
              </span>
              {d.status === 'interested' && request.status === 'open' && (
                <button className="btn btn-primary" onClick={() => select(d.id)}>Select</button>
              )}
              {d.status === 'selected' && <span className="status in_progress">selected</span>}
              {d.status === 'not_selected' && <span className="status pending">not selected</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyBlood() {
  const [tab, setTab] = useState('My Requests');
  const [myRequests, setMyRequests] = useState([]);
  const [myDonorActivity, setMyDonorActivity] = useState([]);
  const [rewards, setRewards] = useState(null);
  const [profile, setProfile] = useState({ bloodGroup: '', isAvailableDonor: true });
  const [redeemPoints, setRedeemPoints] = useState('');
  const [msg, setMsg] = useState('');

  const loadAll = () => {
    bloodApi.mine().then(({ data }) => setMyRequests(data));
    bloodApi.myDonorActivity().then(({ data }) => setMyDonorActivity(data));
    rewardApi.history().then(({ data }) => setRewards(data));
  };
  useEffect(loadAll, []);

  const cancelRequest = async (id) => { await bloodApi.cancel(id); loadAll(); };
  const confirmDonation = async (donationId) => { await bloodApi.confirmDonation(donationId); loadAll(); };
  const disputeDonation = async (donationId) => {
    const reason = prompt('What went wrong?') || '';
    await bloodApi.disputeDonation(donationId, reason);
    loadAll();
  };
  const saveProfile = async () => {
    await bloodApi.updateDonorProfile(profile.bloodGroup || undefined, profile.isAvailableDonor);
    setMsg('Donor profile updated');
    loadAll();
  };
  const redeem = async () => {
    try {
      await rewardApi.redeem(Number(redeemPoints), 'Redemption request');
      setMsg('Redemption request sent to Admin');
      setRedeemPoints('');
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not redeem');
    }
  };

  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {TABS.map((t) => (
          <button key={t} className={t === tab ? 'btn btn-primary' : 'btn'} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {msg && <div style={{ background: 'var(--teal-light)', color: 'var(--teal-dark)', padding: 10, borderRadius: 10, fontSize: 12.5, marginBottom: 14 }}>{msg}</div>}

      {tab === 'My Requests' && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Blood Requests I Posted</h3>
          {myRequests.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>You haven't posted any blood requests yet.</p>}
          {myRequests.map((r) => (
            <div key={r.id} style={{ borderBottom: '1px solid var(--line)', padding: '12px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <b style={{ fontSize: 13.5 }}>{r.blood_group} · {r.hospital_name}</b>
                <span className={`status ${r.status === 'donor_selected' ? 'in_progress' : r.status}`}>{r.status.replace('_', ' ')}</span>
              </div>
              {r.status === 'open' && <RequestDonors request={r} onChange={loadAll} />}
              {r.status === 'open' && <button className="btn" style={{ marginTop: 8 }} onClick={() => cancelRequest(r.id)}>Cancel request</button>}
            </div>
          ))}
        </div>
      )}

      {tab === 'My Donor Activity' && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Where I've Shown Interest</h3>
          {myDonorActivity.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>You haven't shown interest in any request yet.</p>}
          {myDonorActivity.map((d) => (
            <div key={d.id} style={{ borderBottom: '1px solid var(--line)', padding: '12px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <b style={{ fontSize: 13.5 }}>{d.blood_group} · {d.hospital_name}</b>
                <span className={`status ${d.status === 'selected' ? 'in_progress' : d.status === 'not_selected' ? 'pending' : 'under_review'}`}>{d.status}</span>
              </div>
              {d.status === 'selected' && d.requester_phone && (
                <p style={{ fontSize: 12.5, margin: '6px 0' }}>Contact requester: <b>{d.requester_name} · {d.requester_phone}</b></p>
              )}
              {d.status === 'selected' && d.request_status !== 'completed' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                  <button className="btn btn-primary" onClick={() => confirmDonation(d.id)}>I donated ✓</button>
                  <button className="btn btn-danger" onClick={() => disputeDonation(d.id)}>Report an issue</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'Rewards' && (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginTop: 0 }}>Donor Profile</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="select-lang" value={profile.bloodGroup} onChange={(e) => setProfile((p) => ({ ...p, bloodGroup: e.target.value }))}>
                <option value="">My blood group…</option>
                {GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <label style={{ fontSize: 13 }}>
                <input type="checkbox" checked={profile.isAvailableDonor} onChange={(e) => setProfile((p) => ({ ...p, isAvailableDonor: e.target.checked }))} /> Available to donate
              </label>
              <button className="btn btn-primary" onClick={saveProfile}>Save</button>
            </div>
          </div>

          {rewards && (
            <div className="card">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
                <div><small style={{ color: 'var(--muted)' }}>Points</small><strong style={{ display: 'block', fontSize: 22 }}>{rewards.currentPoints}</strong></div>
                <div><small style={{ color: 'var(--muted)' }}>Confirmed donations</small><strong style={{ display: 'block', fontSize: 22 }}>{rewards.confirmedDonations}</strong></div>
                <div><small style={{ color: 'var(--muted)' }}>Badge</small><strong style={{ display: 'block', fontSize: 16, color: 'var(--teal-dark)' }}>{rewards.badge}</strong></div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <input placeholder="Points to redeem" value={redeemPoints} onChange={(e) => setRedeemPoints(e.target.value)}
                  style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', width: 160 }} />
                <button className="btn btn-primary" onClick={redeem}>Request Redemption</button>
              </div>

              <h4 style={{ marginBottom: 8 }}>History</h4>
              {rewards.transactions.map((t) => (
                <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--line)', fontSize: 12.5 }}>
                  <span>{t.description || t.type}</span>
                  <b style={{ color: t.points >= 0 ? 'var(--done)' : 'var(--danger)' }}>{t.points >= 0 ? '+' : ''}{t.points}</b>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
