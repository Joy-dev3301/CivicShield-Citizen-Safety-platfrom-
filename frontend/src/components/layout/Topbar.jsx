import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../api/endpoints';

export default function Topbar({ title, subtitle, onMenuClick, onBellClick, onLoginClick }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) { setUnread(0); return; }
    notificationApi.list().then(({ data }) => setUnread(data.unreadCount)).catch(() => {});
  }, [user]);

  const changeLang = (e) => {
    const lang = e.target.value;
    localStorage.setItem('lang', lang);
    i18n.changeLanguage(lang);
  };

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button className="hamburger" onClick={onMenuClick} aria-label="Toggle menu"><Menu size={20} /></button>
        <div>
          <h1>{title}</h1>
          {subtitle && <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>{subtitle}</span>}
        </div>
      </div>
      <div className="top-actions">
        <select className="select-lang" value={i18n.language} onChange={changeLang}>
          <option value="bn">বাংলা</option>
          <option value="en">English</option>
        </select>
        {user && (
          <button className="bell-btn" onClick={onBellClick} aria-label="Notifications">
            <Bell size={17} />
            {unread > 0 && <span className="bell-badge">{unread}</span>}
          </button>
        )}
        {user ? (
          <button className="avatar" onClick={onLoginClick} title={user.name}>
            {user.name ? user.name[0].toUpperCase() : '?'}
          </button>
        ) : (
          <button className="btn btn-primary" onClick={onLoginClick}>{t('common.login')}</button>
        )}
      </div>
    </header>
  );
}
