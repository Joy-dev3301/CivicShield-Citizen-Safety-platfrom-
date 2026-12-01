import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default Leaflet marker icon paths in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    }
  });
  return null;
}

function MapCenterUpdater({ focus, position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, 15);
    } else if (focus && focus[0] && focus[1]) {
      map.setView([Number(focus[0]), Number(focus[1])], 12);
    }
  }, [focus, position, map]);
  return null;
}

export default function LocationPicker({ height = 280, latitude, longitude, focus, onChange }) {
  const hasPosition = latitude !== '' && latitude != null && longitude !== '' && longitude != null;
  const position = hasPosition ? [Number(latitude), Number(longitude)] : null;
  const defaultCenter = [23.8103, 90.4125]; // Dhaka default

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(Number(pos.coords.latitude.toFixed(6)), Number(pos.coords.longitude.toFixed(6)));
      },
      () => {
        alert('Unable to fetch GPS location. Please click directly on the map.');
      }
    );
  };

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <button type="button" className="btn" onClick={handleUseGPS} style={{ fontSize: 12.5 }}>
          📍 Use My Current GPS Location
        </button>
      </div>
      <div style={{ height, width: '100%', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--line)' }}>
        <MapContainer center={position || defaultCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onSelect={onChange} />
          <MapCenterUpdater focus={focus} position={position} />
          {position && <Marker position={position} />}
        </MapContainer>
      </div>
    </div>
  );
}