import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Home, MapPin, Phone, AlertTriangle, Navigation2,
  Plus, ClipboardList, Bell, CheckSquare, BarChart3, Settings, Droplet, Heart, ShieldAlert
} from 'lucide-react';

// Same role -> allowed-nav-item mapping we validated in the clickable
// prototype, now driving the real sidebar.
const ROLE_ACCESS = {
  guest: ['home', 'map', 'directory', 'sos', 'track', 'blood'],
  citizen: ['home', 'map', 'directory', 'sos', 'track', 'blood', 'report', 'myReports', 'notifications', 'bloodNew', 'bloodMine'],
  staff: ['home', 'map', 'directory', 'track', 'blood', 'notifications', 'staff'],
  admin: ['home', 'map', 'directory', 'sos', 'track', 'blood', 'report', 'myReports', 'notifications', 'admin', 'manage', 'bloodDisputes']
};

const GROUPS = [
  {
    key: 'public',
    items: [
      { key: 'home', to: '/', icon: Home },
      { key: 'map', to: '/map', icon: MapPin },
      { key: 'directory', to: '/directory', icon: Phone },
      { key: 'sos', to: '/sos', icon: AlertTriangle },
      { key: 'track', to: '/track', icon: Navigation2 },
      { key: 'blood', to: '/blood', icon: Droplet }
    ]
  },
  {
    key: 'citizen',
    items: [
      { key: 'report', to: '/report', icon: Plus },
      { key: 'myReports', to: '/my-reports', icon: ClipboardList },
      { key: 'bloodNew', to: '/blood/new', icon: Heart },
      { key: 'bloodMine', to: '/blood/mine', icon: Droplet },
      { key: 'notifications', to: '/notifications', icon: Bell }
    ]
  },
  {
    key: 'operations',
    items: [
      { key: 'staff', to: '/staff', icon: CheckSquare },
      { key: 'admin', to: '/admin', icon: BarChart3 },
      { key: 'manage', to: '/manage', icon: Settings },
      { key: 'bloodDisputes', to: '/blood/disputes', icon: ShieldAlert }
    ]
  }
];

export default function Sidebar({ role, open }) {
  const { t } = useTranslation();
  const allowed = ROLE_ACCESS[role] || ROLE_ACCESS.guest;

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <div className="logo">CS</div>
        <div>
          <b>{t('appName')}</b>
          <div style={{ fontSize: 11, color: 'var(--muted)' }}>{t('appTagline')}</div>
        </div>
      </div>

      {GROUPS.map((group) => {
        const visibleItems = group.items.filter((item) => allowed.includes(item.key));
        if (visibleItems.length === 0) return null;
        return (
          <div className="nav-group" key={group.key}>
            <div className="nav-label">{t(`nav.${group.key}`)}</div>
            {visibleItems.map(({ key, to, icon: Icon }) => (
              <NavLink
                key={key}
                to={to}
                end={to === '/'}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <Icon size={17} /> {t(`nav.${key}`)}
              </NavLink>
            ))}
          </div>
        );
      })}
    </aside>
  );
}
