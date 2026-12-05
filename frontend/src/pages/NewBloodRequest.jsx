import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { locationApi, bloodApi } from '../api/endpoints';

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const inputStyle = { border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', width: '100%', fontSize: 13.5 };
const labelStyle = { fontSize: 12.5, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 };

export default function NewBloodRequest() {
  const navigate = useNavigate();
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [form, setForm] = useState({
    bloodGroup: 'A+', unitsNeeded: 1, urgency: 'normal', hospitalName: '',
    patientName: '', patientNote: '', divisionId: '', districtId: '', neededByDate: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { locationApi.divisions().then(({ data }) => setDivisions(data)); }, []);

  const onDivisionChange = (id) => {
    setForm((f) => ({ ...f, divisionId: id, districtId: '' }));
    setDistricts([]);
    if (id) locationApi.districts(id).then(({ data }) => setDistricts(data));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.hospitalName) { setError('Hospital name is required'); return; }
    setSubmitting(true);
    try {
      await bloodApi.create(form);
      navigate('/blood/mine');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit the request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 640, margin: '0 auto' }}>
      <h3 style={{ marginTop: 0 }}>Request Blood</h3>
      <div style={{ background: 'var(--teal-light)', color: 'var(--teal-dark)', padding: 10, borderRadius: 10, fontSize: 12, marginBottom: 16 }}>
        Patient name and notes are private — only you and the donor you select will ever see them.
      </div>
      <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div>
          <label style={labelStyle}>Blood Group *</label>
          <select style={inputStyle} value={form.bloodGroup} onChange={(e) => setForm((f) => ({ ...f, bloodGroup: e.target.value }))}>
            {GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Units Needed</label>
          <input type="number" min="1" style={inputStyle} value={form.unitsNeeded} onChange={(e) => setForm((f) => ({ ...f, unitsNeeded: e.target.value }))} />
        </div>
        <div>
          <label style={labelStyle}>Urgency *</label>
          <select style={inputStyle} value={form.urgency} onChange={(e) => setForm((f) => ({ ...f, urgency: e.target.value }))}>
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Needed By</label>
          <input type="date" style={inputStyle} value={form.neededByDate} onChange={(e) => setForm((f) => ({ ...f, neededByDate: e.target.value }))} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Hospital Name *</label>
          <input style={inputStyle} value={form.hospitalName} onChange={(e) => setForm((f) => ({ ...f, hospitalName: e.target.value }))} />
        </div>
        <div>
          <label style={labelStyle}>Division</label>
          <select style={inputStyle} value={form.divisionId} onChange={(e) => onDivisionChange(e.target.value)}>
            <option value="">Select division</option>
            {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>District</label>
          <select style={inputStyle} value={form.districtId} onChange={(e) => setForm((f) => ({ ...f, districtId: e.target.value }))} disabled={!districts.length}>
            <option value="">{districts.length ? 'Select district' : 'Select division first'}</option>
            {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Patient Name (private)</label>
          <input style={inputStyle} value={form.patientName} onChange={(e) => setForm((f) => ({ ...f, patientName: e.target.value }))} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Note (private)</label>
          <textarea style={{ ...inputStyle, minHeight: 70 }} value={form.patientNote} onChange={(e) => setForm((f) => ({ ...f, patientNote: e.target.value }))} />
        </div>
        {error && <p style={{ color: 'var(--danger)', fontSize: 12.5, margin: 0, gridColumn: '1 / -1' }}>{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={submitting} style={{ gridColumn: '1 / -1' }}>
          {submitting ? 'Submitting…' : 'Submit Request'}
        </button>
      </form>
    </div>
  );
}
