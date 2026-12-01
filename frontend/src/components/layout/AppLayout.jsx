import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { PAGE_TITLES } from './pageTitles';
import { useAuth } from '../../context/AuthContext';
import './layout.css';

export default function AppLayout() {
  const { t } = useTranslation();
  const { role } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const [titleKey, subtitle] = PAGE_TITLES[location.pathname] || ['appName', ''];

  // On a phone the sidebar is a slide-over drawer: close it whenever the page changes,
  // otherwise it stays on top of the page the user just opened.
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  return (
    <div className="app-shell">
      <Sidebar role={role} open={sidebarOpen} />
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
      <div className="main-area">
        <Topbar
          title={t(titleKey)}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen((v) => !v)}
          onBellClick={() => navigate('/notifications')}
          onLoginClick={() => navigate('/login')}
        />
        <section className="content">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
