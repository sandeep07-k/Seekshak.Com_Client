import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { formatDateTime } from '../utils/format';

export const NotificationsPage = () => {
  const { setUnreadCount } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.notifications({ limit: 50 });
      setItems(res.notifications || []);
      setUnreadCount(res.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    await api.markRead(id);
    await load();
  };

  const markAll = async () => {
    await api.markAllRead();
    await load();
  };

  const remove = async (id) => {
    await api.deleteNotification(id);
    await load();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold text-slate-900">Notifications</h1>
        {items.some((n) => !n.isRead) && (
          <button type="button" onClick={markAll} className="btn-secondary px-4 py-2 text-xs">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <LoadingSpinner label="Loading notifications..." />
        ) : items.length === 0 ? (
          <EmptyState icon={Bell} title="You're all caught up" description="Updates about applications, matches, demos, and verification will appear here." />
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <div
                key={n._id}
                className={`card flex items-start justify-between gap-4 p-4 transition ${
                  !n.isRead ? 'border-brand-200 bg-brand-50/40' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-brand-600" />}
                    <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span>{formatDateTime(n.createdAt)}</span>
                    {n.link && (
                      <Link
                        to={n.link}
                        onClick={() => !n.isRead && markRead(n._id)}
                        className="font-semibold text-brand-600 hover:underline"
                      >
                        View →
                      </Link>
                    )}
                    {!n.isRead && (
                      <button type="button" onClick={() => markRead(n._id)} className="font-semibold text-slate-500 hover:text-brand-600">
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(n._id)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
