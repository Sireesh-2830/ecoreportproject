import React, { useEffect, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Trash2,
  ExternalLink,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../hooks/useAuth';
import EmptyState from '../../components/common/EmptyState';
import { formatDateTime, timeAgo } from '../../utils/formatters';
import toast from 'react-hot-toast';

const AdminNotificationsPage = () => {
  const { refreshNotifications } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    setLoading(true);
    try {
      const data = await notificationService.getNotifications();
      if (data && data.success) {
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      refreshNotifications();
      toast.success('All administrative alerts marked as read');
    } catch (err) {
      toast.error('Failed to mark all read');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n._id !== id));
      refreshNotifications();
      toast.success('Notification removed');
    } catch (err) {
      toast.error('Failed to delete notification');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Administrative Alerts</h2>
          <p className="text-xs text-gray-500 mt-1">
            System logs, citizen escalations, and official municipal dispatch alerts.
          </p>
        </div>

        {notifications.some(n => !n.isRead) && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-forest-800 hover:bg-emerald-50 transition-colors"
          >
            <CheckCheck className="w-4 h-4 text-emerald-600" />
            Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No alerts"
          description="Your administrative inbox is clear. System alerts and escalations will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                notif.isRead
                  ? 'bg-white border-gray-200 text-gray-700 shadow-xs'
                  : 'bg-emerald-50/70 border-emerald-300 text-forest-950 shadow-sm'
              }`}
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  {!notif.isRead && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0" />
                  )}
                  <h4 className="text-sm font-bold text-gray-900">{notif.title}</h4>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed pl-4">
                  {notif.message}
                </p>

                <div className="flex items-center gap-4 pl-4 pt-1 text-[11px] text-gray-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {timeAgo(notif.createdAt)} ({formatDateTime(notif.createdAt)})
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleDelete(notif._id)}
                className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-white rounded-lg transition-colors flex-shrink-0"
                title="Delete alert"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminNotificationsPage;
