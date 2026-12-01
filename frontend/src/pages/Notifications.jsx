import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationApi } from '../api/endpoints';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await notificationApi.list();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkRead = async (id) => {
    await notificationApi.markRead(id);
    load();
  };

  const handleMarkAllRead = async () => {
    await notificationApi.markAllRead();
    load();
  };

  if (loading) return <div className="card">Loading notifications...</div>;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Bell size={20} color="var(--teal)" />
          <div>
            <h3 style={{ margin: 0 }}>Notifications</h3>
            <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              You have {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
            </span>
          </div>
        </div>
        {unreadCount > 0 && (
          <button className="btn" onClick={handleMarkAllRead} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCheck size={16} /> Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p style={{ color: 'var(--muted)', fontSize: 13.5, padding: '16px 0' }}>
          No notifications yet.
        </p>
      ) : (
        <div>
          {notifications.map((n) => (
            <div
              key={n.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                padding: '14px 12px',
                borderBottom: '1px solid var(--line)',
                background: n.is_read ? 'transparent' : 'var(--teal-light)',
                borderRadius: n.is_read ? 0 : 10,
                marginBottom: n.is_read ? 0 : 6
              }}
            >
              <div>
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: n.is_read ? 400 : 600 }}>
                  {n.message}
                </p>
                <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                  {new Date(n.created_at).toLocaleString()} • {n.type}
                </span>
              </div>

              {!n.is_read && (
                <button className="btn btn-primary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleMarkRead(n.id)}>
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}