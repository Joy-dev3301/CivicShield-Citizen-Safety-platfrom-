
import { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

import { reportApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const API_ORIGIN = new URL(
  API_BASE_URL,
  window.location.origin
).origin;

function getPhotoUrl(photoUrl) {
  if (!photoUrl) return '';

  if (/^https?:\/\//i.test(photoUrl)) {
    return photoUrl;
  }

  return `${API_ORIGIN}${
    photoUrl.startsWith('/') ? '' : '/'
  }${photoUrl}`;
}

function formatDate(value) {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleString();
}

const STATUS_COLOR = {
  pending: '#b8790f',
  under_review: '#4338ca',
  in_progress: '#0f6e56',
  resolved: '#1a7a4c'
};

function RecenterOnLocate({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 14);
    }
  }, [position, map]);

  return null;
}

export default function SafetyMap() {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [myLocation, setMyLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mapError, setMapError] = useState('');

  const { role } = useAuth();

  useEffect(() => {
    let active = true;

    const loadReports = async () => {
      setLoading(true);
      setMapError('');

      const params = {
        status: status || undefined,
        category: category || undefined
      };

      try {
        const response = role === 'admin'
          ? await reportApi.listAdminMap(params)
          : await reportApi.listPublic(params);

        if (active) {
          setReports(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (error) {
        console.error('Could not load map reports:', error);

        if (active) {
          setMapError(
            error.response?.data?.error ||
            'Could not load reports. Please try again.'
          );
          setReports([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadReports();

    return () => {
      active = false;
    };
  }, [status, category, role]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Your browser does not support location services.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation([
          pos.coords.latitude,
          pos.coords.longitude
        ]);
      },
      () => {
        alert('Could not get your location.');
      }
    );
  };

  const withCoords = reports.filter(
    (report) =>
      report.latitude !== null &&
      report.latitude !== undefined &&
      report.longitude !== null &&
      report.longitude !== undefined
  );

  const center = withCoords.length
    ? [
        Number(withCoords[0].latitude),
        Number(withCoords[0].longitude)
      ]
    : [23.8103, 90.4125];

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 14
        }}
      >
        <div>
          <h3 style={{ margin: 0 }}>
            Public Safety Map &amp; Hotspots
          </h3>

          <span
            style={{
              color: 'var(--muted)',
              fontSize: 12.5
            }}
          >
            Guest-accessible • Leaflet + OpenStreetMap
          </span>

          {role === 'admin' && (
            <div
              style={{
                fontSize: 11,
                color: '#0f6e56',
                marginTop: 4
              }}
            >
              Admin view: click a report marker to see details
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap'
          }}
        >
          <button
            className="btn"
            onClick={useMyLocation}
          >
            ⌖ Use my location
          </button>

          <select
            className="select-lang"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            <option value="pothole">Pothole</option>
            <option value="waterlogging">Waterlogging</option>
            <option value="broken_light">Broken Light</option>
            <option value="fallen_tree">Fallen Tree</option>
            <option value="accident">Accident</option>
            <option value="others">Others</option>
          </select>

          <select
            className="select-lang"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {loading && (
        <p style={{ color: 'var(--muted)', fontSize: 13 }}>
          Loading map reports...
        </p>
      )}

      {mapError && (
        <p
          style={{
            color: '#b42318',
            fontSize: 13,
            marginBottom: 10
          }}
        >
          {mapError}
        </p>
      )}

      <div
        style={{
          height: 430,
          borderRadius: 12,
          overflow: 'hidden'
        }}
      >
        <MapContainer
          center={center}
          zoom={12}
          style={{
            height: '100%',
            width: '100%'
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <RecenterOnLocate position={myLocation} />

          {myLocation && (
            <CircleMarker
              center={myLocation}
              radius={8}
              pathOptions={{
                color: '#159a7c',
                fillColor: '#159a7c',
                fillOpacity: 0.9
              }}
            >
              <Popup>You are here</Popup>
            </CircleMarker>
          )}

          {withCoords.map((r) => (
            <CircleMarker
              key={r.id}
              center={[
                Number(r.latitude),
                Number(r.longitude)
              ]}
              radius={9}
              pathOptions={{
                color: STATUS_COLOR[r.status] || '#666',
                fillColor: STATUS_COLOR[r.status] || '#666',
                fillOpacity: 0.85
              }}
            >
              <Popup maxWidth={260} minWidth={210}>
                <div
                  style={{
                    width: 230,
                    maxWidth: '100%',
                    color: '#243247'
                  }}
                >
                  {/* Report heading */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 7
                    }}
                  >
                    <strong
                      style={{
                        textTransform: 'capitalize',
                        fontSize: 14
                      }}
                    >
                      {String(r.category || 'Report').replace(/_/g, ' ')}
                    </strong>

                    <span
                      style={{
                        fontSize: 10,
                        padding: '3px 6px',
                        borderRadius: 10,
                        background: '#eef2f7',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      #{r.id}
                    </span>
                  </div>

                  {/* Description */}
                  <div
                    style={{
                      fontSize: 11,
                      color: '#64748b',
                      marginBottom: 4
                    }}
                  >
                    Problem description
                  </div>

                  <p
                    style={{
                      fontSize: 12,
                      lineHeight: 1.45,
                      margin: '0 0 9px',
                      overflowWrap: 'anywhere',
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {r.description || 'No description provided.'}
                  </p>

                  {/* Uploaded photo */}
                  {r.photo_url ? (
                    <img
                      src={getPhotoUrl(r.photo_url)}
                      alt={`Uploaded photo for report ${r.id}`}
                      loading="lazy"
                      style={{
                        display: 'block',
                        width: '100%',
                        maxHeight: 135,
                        objectFit: 'cover',
                        borderRadius: 7,
                        marginBottom: 8
                      }}
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        padding: '9px 7px',
                        marginBottom: 8,
                        background: '#f1f5f9',
                        borderRadius: 7,
                        color: '#64748b',
                        fontSize: 11,
                        textAlign: 'center'
                      }}
                    >
                      No photo uploaded
                    </div>
                  )}

                  {/* Status and confirmations */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                      fontSize: 11,
                      color: '#64748b',
                      borderTop: '1px solid #e2e8f0',
                      paddingTop: 7
                    }}
                  >
                    <span>
                      Status: {String(r.status || 'unknown').replace(/_/g, ' ')}
                    </span>

                    <span>
                      {r.vote_count || 0} confirmation(s)
                    </span>
                  </div>

                  {/* Report date */}
                  <div
                    style={{
                      fontSize: 10,
                      color: '#94a3b8',
                      marginTop: 5
                    }}
                  >
                    {formatDate(r.created_at)}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      {!loading && !mapError && withCoords.length === 0 && (
        <p
          style={{
            fontSize: 12,
            color: 'var(--muted)',
            marginTop: 10
          }}
        >
          No reports with valid map coordinates found.
        </p>
      )}

      <div
        style={{
          display: 'flex',
          gap: 14,
          marginTop: 12,
          flexWrap: 'wrap',
          fontSize: 11.5,
          color: 'var(--muted)'
        }}
      >
        {Object.entries(STATUS_COLOR).map(([key, color]) => (
          <span
            key={key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5
            }}
          >
            <i
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: color,
                display: 'inline-block'
              }}
            />

            {key.replace(/_/g, ' ')}
          </span>
        ))}
      </div>
    </div>
  );
}
