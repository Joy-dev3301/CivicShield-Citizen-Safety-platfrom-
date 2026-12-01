import { useEffect, useState } from 'react';
import { Ambulance, Shield, Flame, Phone as PhoneIcon } from 'lucide-react';
import { directoryApi } from '../api/endpoints';

const ICONS = { ambulance: Ambulance, police: Shield, fire: Flame, hospital: PhoneIcon, other: PhoneIcon };

export default function Directory() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    directoryApi.list().then(({ data }) => setEntries(data));
  }, []);

  return (
    <>
      <div style={{ background: 'var(--warning-light)', border: '1px solid #f5e2b4', color: '#8a5c10', padding: '11px 14px', borderRadius: 12, fontSize: 12.5, marginBottom: 16 }}>
        Guest users can view this directory and call these numbers without logging in.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {entries.map((entry) => {
          const Icon = ICONS[entry.service_type] || PhoneIcon;
          return (
            <div key={entry.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--teal-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={20} color="var(--teal-dark)" />
                </div>
                <div>
                  <h4 style={{ margin: '0 0 3px', fontSize: 14.5 }}>{entry.name}</h4>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>{entry.address || entry.district_name || 'National service'}</p>
                </div>
              </div>
              <a href={`tel:${entry.phone}`} className="btn btn-primary" style={{ textDecoration: 'none' }}>Call {entry.phone}</a>
            </div>
          );
        })}
        {entries.length === 0 && <p style={{ color: 'var(--muted)' }}>No directory entries yet.</p>}
      </div>
    </>
  );
}
