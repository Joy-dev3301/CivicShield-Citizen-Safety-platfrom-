
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { locationApi, reportApi } from '../api/endpoints';
import LocationPicker from '../components/common/LocationPicker';

const CATEGORIES = [
  { value: 'pothole', label: 'Pothole' },
  { value: 'waterlogging', label: 'Waterlogging' },
  { value: 'broken_light', label: 'Broken Light' },
  { value: 'fallen_tree', label: 'Fallen Tree' },
  { value: 'accident', label: 'Accident' }
];

const inputStyle = {
  border: '1px solid var(--line)',
  borderRadius: 10,
  padding: '10px 12px',
  width: '100%',
  fontSize: 13.5
};

const labelStyle = {
  fontSize: 12.5,
  fontWeight: 600,
  color: '#374151',
  display: 'block',
  marginBottom: 6
};

export default function ReportHazard() {
  const navigate = useNavigate();

  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [unions, setUnions] = useState([]);

  const [form, setForm] = useState({
    category: 'pothole',
    description: '',
    referenceLink: '',
    divisionId: '',
    districtId: '',
    upazilaId: '',
    unionId: '',
    latitude: '',
    longitude: '',
    severity: 'minor',
    vehiclesInvolved: '',
    injuries: false
  });

  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Load divisions
  useEffect(() => {
    let active = true;

    locationApi.divisions()
      .then(({ data }) => {
        if (active) setDivisions(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.error ||
            'Could not load divisions. Please refresh the page.'
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Division selection
  const onDivisionChange = async (id) => {
    setForm((f) => ({
      ...f,
      divisionId: id,
      districtId: '',
      upazilaId: '',
      unionId: ''
    }));

    setDistricts([]);
    setUpazilas([]);
    setUnions([]);

    if (!id) return;

    try {
      const { data } = await locationApi.districts(id);
      setDistricts(data);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Could not load districts'
      );
    }
  };

  // District selection
  const onDistrictChange = async (id) => {
    setForm((f) => ({
      ...f,
      districtId: id,
      upazilaId: '',
      unionId: ''
    }));

    setUpazilas([]);
    setUnions([]);

    if (!id) return;

    try {
      const { data } = await locationApi.upazilas(id);
      setUpazilas(data);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Could not load upazilas'
      );
    }
  };

  // Upazila selection
  const onUpazilaChange = async (id) => {
    setForm((f) => ({
      ...f,
      upazilaId: id,
      unionId: ''
    }));

    setUnions([]);

    if (!id) return;

    try {
      const { data } = await locationApi.unions(id);
      setUnions(data);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Could not load unions'
      );
    }
  };

  // Selected district coordinates for map focus
  const selectedDistrict = districts.find(
    (d) => String(d.id) === String(form.districtId)
  );

  const mapFocus = selectedDistrict
    ? [selectedDistrict.latitude, selectedDistrict.longitude]
    : null;

  // Update map location
  const handleLocationChange = (lat, lng) => {
    setForm((f) => ({
      ...f,
      latitude: lat,
      longitude: lng
    }));
  };

  // Submit report
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError('');

    if (!form.divisionId || !form.districtId) {
      setError('Please select the division and district');
      return;
    }

    if (
      form.latitude === '' ||
      form.latitude == null ||
      form.longitude === '' ||
      form.longitude == null
    ) {
      setError('Please mark the exact location using GPS or by clicking on the map');
      return;
    }

    if (!form.description.trim()) {
      setError('Description is required');
      return;
    }

    if (
      form.category === 'accident' &&
      !form.severity
    ) {
      setError('Severity is required for accidents');
      return;
    }

    if (photo && photo.size > 5 * 1024 * 1024) {
      setError('Photo size must not exceed 5MB');
      return;
    }

    const fd = new FormData();

    fd.append('category', form.category);
    fd.append('description', form.description.trim());

    if (form.referenceLink.trim()) {
      fd.append('referenceLink', form.referenceLink.trim());
    }

    fd.append('divisionId', form.divisionId);
    fd.append('districtId', form.districtId);

    if (form.upazilaId) {
      fd.append('upazilaId', form.upazilaId);
    }

    if (form.unionId) {
      fd.append('unionId', form.unionId);
    }

    // Preserve valid coordinates, including zero values
    fd.append('latitude', String(form.latitude));
    fd.append('longitude', String(form.longitude));

    if (form.category === 'accident') {
      fd.append('severity', form.severity);
      fd.append('vehiclesInvolved', form.vehiclesInvolved || '0');
      fd.append('injuries', String(form.injuries));
    }

    if (photo) {
      fd.append('photo', photo);
    }

    setSubmitting(true);

    try {
      console.log('Submitting report:', {
        category: form.category,
        latitude: form.latitude,
        longitude: form.longitude,
        districtId: form.districtId
      });

      await reportApi.create(fd);

      navigate('/my-reports', { replace: true });

    } catch (err) {
      console.error('Report submission failed:', err);

      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Could not submit the report. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 16
      }}>
        <div>
          <h3 style={{ margin: 0 }}>
            Report a Road Hazard / Accident
          </h3>
          <span style={{
            color: 'var(--muted)',
            fontSize: 12.5
          }}>
            Your report helps keep the community safe
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 16
        }}>
          <div>
            <label style={labelStyle}>Category *</label>
            <select
              style={inputStyle}
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  category: e.target.value
                }))
              }
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Reference Link</label>
            <input
              style={inputStyle}
              placeholder="https://maps.google.com/..."
              value={form.referenceLink}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  referenceLink: e.target.value
                }))
              }
            />
          </div>

          <div>
            <label style={labelStyle}>Division *</label>
            <select
              style={inputStyle}
              value={form.divisionId}
              onChange={(e) => onDivisionChange(e.target.value)}
            >
              <option value="">Select division</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>District *</label>
            <select
              style={inputStyle}
              value={form.districtId}
              onChange={(e) => onDistrictChange(e.target.value)}
              disabled={!districts.length}
            >
              <option value="">
                {districts.length
                  ? 'Select district'
                  : 'Select division first'}
              </option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Upazila / City Area *</label>
            <select
              style={inputStyle}
              value={form.upazilaId}
              onChange={(e) => onUpazilaChange(e.target.value)}
              disabled={!upazilas.length}
            >
              <option value="">
                {upazilas.length
                  ? 'Select upazila'
                  : 'Select district first'}
              </option>
              {upazilas.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Union / Thana *</label>
            <select
              style={inputStyle}
              value={form.unionId}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  unionId: e.target.value
                }))
              }
              disabled={!unions.length}
            >
              <option value="">
                {unions.length
                  ? 'Select union/thana'
                  : 'Select upazila first'}
              </option>
              {unions.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{
            gridColumn: '1 / -1',
            minWidth: 0,
            width: '100%'
          }}>
            <label style={labelStyle}>Exact Location *</label>

            <LocationPicker
              height={280}
              latitude={form.latitude}
              longitude={form.longitude}
              focus={mapFocus}
              onChange={handleLocationChange}
            />

            <p style={{
              fontSize: 12,
              color: 'var(--muted)',
              marginTop: 7
            }}>
              {form.latitude !== '' && form.longitude !== ''
                ? `Selected coordinates: ${form.latitude}, ${form.longitude}`
                : 'Use GPS or click on the map to select the exact location.'}
            </p>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Photo</label>

            <label style={{
              display: 'block',
              border: '1.5px dashed #cfd8d5',
              borderRadius: 12,
              padding: 22,
              textAlign: 'center',
              fontSize: 12,
              color: 'var(--muted)',
              cursor: 'pointer'
            }}>
              <b style={{
                display: 'block',
                color: 'var(--teal-dark)',
                fontSize: 13,
                marginBottom: 4
              }}>
                {photo ? photo.name : '+ Click to upload'}
              </b>

              JPG / PNG / WEBP, up to 5MB

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={(e) =>
                  setPhoto(e.target.files?.[0] || null)
                }
              />
            </label>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Description *</label>

            <textarea
              style={{ ...inputStyle, minHeight: 90 }}
              value={form.description}
              placeholder="Describe the issue, exact landmark, traffic condition, or any useful information..."
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  description: e.target.value
                }))
              }
            />
          </div>

          {form.category === 'accident' && (
            <div style={{
              gridColumn: '1 / -1',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 16
            }}>
              <div>
                <label style={labelStyle}>Severity</label>
                <select
                  style={inputStyle}
                  value={form.severity}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      severity: e.target.value
                    }))
                  }
                >
                  <option value="minor">Minor</option>
                  <option value="moderate">Moderate</option>
                  <option value="major">Major</option>
                  <option value="fatal">Fatal</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Vehicles involved</label>
                <input
                  style={inputStyle}
                  type="number"
                  min="0"
                  value={form.vehiclesInvolved}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      vehiclesInvolved: e.target.value
                    }))
                  }
                />
              </div>

              <div>
                <label style={labelStyle}>Injuries?</label>
                <select
                  style={inputStyle}
                  value={String(form.injuries)}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      injuries: e.target.value === 'true'
                    }))
                  }
                >
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </div>

              {(form.severity === 'major' ||
                form.severity === 'fatal') && (
                <div style={{
                  gridColumn: '1 / -1',
                  padding: '11px 12px',
                  background: '#fff7e5',
                  border: '1px solid #f3e0aa',
                  borderRadius: 11,
                  fontSize: 11,
                  color: '#785d1b'
                }}>
                  ⚡ For Major/Fatal accidents, consider also sending an{' '}
                  <a
                    href="/sos"
                    style={{
                      color: '#785d1b',
                      fontWeight: 700
                    }}
                  >
                    Emergency Request
                  </a>.
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <p style={{
            color: 'var(--danger)',
            fontSize: 12.5,
            marginTop: 14
          }}>
            {error}
          </p>
        )}

        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginTop: 18
        }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
