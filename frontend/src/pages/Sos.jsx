import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { emergencyApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import LocationPicker from '../components/common/LocationPicker';

const inputStyle = { border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', width: '100%', fontSize: 13.5 };
const labelStyle = { fontSize: 12.5, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 };

export default function Sos() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Only a Citizen uses the logged-in endpoint. Guests, and Staff/Admin (who have no
  // citizen account), send through the public SOS endpoint with a name + phone.
  const isCitizen = !!user && user.role === 'citizen';

  const [form, setForm] = useState({
    name: user && !isCitizen ? user.name : '',
    phone: isCitizen ? user.phone || '' : '',
    emergencyType: 'accident', description: '', latitude: '', longitude: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  // On a page refresh the logged-in user loads a moment AFTER this page mounts,
  // so fill in their saved phone / name once it arrives (without overwriting typing).
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      phone: f.phone || (user.role === 'citizen' ? user.phone || '' : ''),
      name: f.name || (user.role !== 'citizen' ? user.name || '' : '')
    }));
  }, [user]);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.phone.trim()) { setError('A contact phone number is required'); return; }
    if (!isCitizen && !form.name.trim()) { setError('Your name is required'); return; }

    const payload = {
      emergencyType: form.emergencyType, description: form.description,
      latitude: form.latitude, longitude: form.longitude, phone: form.phone.trim()
    };

    setSubmitting(true);
    try {
      const { data } = isCitizen
        ? await emergencyApi.createAsCitizen(payload)
        : await emergencyApi.createAsGuest({ ...payload, name: form.name.trim() });
      setResult({ trackingCode: data.trackingCode, phone: form.phone.trim() });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send the SOS request');
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(result.trackingCode); setCopied(true); } catch { /* ignore */ }
  };

  if (result) {
    return (
      <div className="card" style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
        <h3 style={{ marginTop: 0 }}>SOS Sent ✅</h3>
        <p style={{ margin: '0 0 4px' }}>Your tracking code is:</p>
        <p style={{ fontSize: 26, fontWeight: 700, color: 'var(--teal-dark)', letterSpacing: 1, margin: '4px 0 10px' }}>{result.trackingCode}</p>
        <button className="btn" onClick={copyCode}>{copied ? 'Copied ✓' : 'Copy code'}</button>
        <p style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 14 }}>
          To check the status, enter this code together with the phone number <b>{result.phone}</b> on the Track Request page — no login needed.
          {isCitizen && ' It is also listed under “My SOS requests” on that page.'}
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/track')}>Go to Track Request</button>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
      <h3 style={{ marginTop: 0 }}>🚨 Quick SOS</h3>
      <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>
        {isCitizen ? `Sending as ${user.name}` : 'No login required'}
      </span>

      <div style={{ padding: 13, borderRadius: 13, background: '#fff2f3', border: '1px solid #ffd5d9', color: '#a63a45', fontSize: 12, margin: '15px 0' }}>
        <b>Emergency flow:</b> send your details, receive a tracking code, then check status publicly.
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: isCitizen ? '1fr' : '1fr 1fr', gap: 14 }}>
          {!isCitizen && (
            <div>
              <label style={labelStyle}>Full name *</label>
              <input style={inputStyle} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
          )}
          <div>
            <label style={labelStyle}>Contact phone *</label>
            <input style={inputStyle} value={form.phone} placeholder="01XXXXXXXXX"
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Emergency type *</label>
          <select style={inputStyle} value={form.emergencyType} onChange={(e) => setForm((f) => ({ ...f, emergencyType: e.target.value }))}>
            <option value="accident">Accident</option>
            <option value="medical">Medical</option>
            <option value="fire">Fire</option>
            <option value="police">Police</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label style={labelStyle}>Where are you? (recommended)</label>
          <LocationPicker
            height={220}
            latitude={form.latitude}
            longitude={form.longitude}
            onChange={(lat, lng) => setForm((f) => ({ ...f, latitude: lat, longitude: lng }))}
          />
        </div>

        <div>
          <label style={labelStyle}>Short message</label>
          <textarea style={{ ...inputStyle, minHeight: 80 }} placeholder="What happened?"
            value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </div>

        {error && <p style={{ color: 'var(--danger)', fontSize: 12.5, margin: 0 }}>{error}</p>}

        <button type="submit" className="btn btn-danger" disabled={submitting}>
          {submitting ? 'Sending…' : '🚨 Send SOS Request'}
        </button>
      </form>
    </div>
  );
}
