import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { notificationService } from '../../services/appServices.js';
import { formatRelativeTime, getErrorMessage } from '../../utils/formatters.js';

export default function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const wrapperRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await notificationService.getNotifications();
      setItems(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load notifications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadNotifications();
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update notification.'));
    }
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={handleToggle}
        className="relative p-2 text-[#4B5563] hover:text-[#166534] hover:bg-[#ECFDF5] rounded-lg transition-colors"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-[#166534] text-white text-[10px] font-semibold tabular-nums leading-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-[#E2E8E4] shadow-lg z-40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8E4]">
            <h3 className="text-sm font-semibold text-[#1F2937]">Notifications</h3>
            <span className="text-xs text-[#6B7280] tabular-nums">
              {unreadCount} unread
            </span>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-[#EEF2EF]">
            {loading ? (
              <p className="px-4 py-8 text-center text-sm text-[#6B7280]">Loading notifications...</p>
            ) : error ? (
              <p className="px-4 py-6 text-center text-sm text-red-700">{error}</p>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-[#1F2937]">No notifications yet</p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Updates about requests, pickups, and reviews will appear here.
                </p>
              </div>
            ) : (
              items.map((n) => (
                <div
                  key={n._id}
                  className={`px-4 py-3.5 transition-colors ${n.isRead ? 'bg-white' : 'bg-[#F3FAF6]'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1F2937] leading-snug">
                        {n.title || 'Account update'}
                      </p>
                      <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">{n.message}</p>
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#6B7280]">
                        <span>{String(n.type || 'update').replace(/_/g, ' ')}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatRelativeTime(n.createdAt)}</span>
                      </div>
                    </div>
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(n._id)}
                        className="p-1.5 text-[#166534] hover:bg-[#D1FAE5] rounded-lg transition-colors shrink-0"
                        title="Mark as read"
                        aria-label="Mark notification as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
