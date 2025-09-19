'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, X } from 'lucide-react';
import API from '@/lib/utils/axiosConfig';
import formatDateTime from '../functions/FormatTime';
import { useAuth } from '@/lib/context/AuthContext';
import { toast } from 'sonner';

interface Notification {
  id: number;
  subject: string;
  message: string;
  time: string;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onNotificationsChange?: (updated: Notification[]) => void;
}

export function NotificationPanel({
  isOpen,
  onClose,
  notifications,
  onNotificationsChange,
}: NotificationPanelProps) {
  const [clearing, setClearing] = useState(false);
  // local state to drive immediate UI updates
  const [localNotifications, setLocalNotifications] = useState<Notification[]>(
    notifications ?? []
  );
  // list of ids currently being deleted (to disable UI for them)
  const [deletingIds, setDeletingIds] = useState<number[]>([]);
  const { role } = useAuth();

  // keep localNotifications in sync when parent prop changes
  useEffect(() => {
    setLocalNotifications(notifications ?? []);
  }, [notifications]);

  // helper to get role fallback
  const resolvedRole = role ?? (typeof window !== 'undefined' && localStorage.getItem('role')) ?? 'MEMBER';

  // Delete a single notification (optimistic update)
  const handleDelete = useCallback(
    async (id: number) => {
      if (!id) return;
      if (deletingIds.includes(id)) return; // already deleting

      const token = localStorage.getItem('jwt');
      const email = localStorage.getItem('email');
      if (!email) {
        toast.error('User email not found');
        return;
      }

      const endpoint = resolvedRole === 'MEMBER' ? '/member/clear-notification' : '/manager/clear-notification';

      // keep a snapshot so we can revert on failure
      const previous = localNotifications;

      // optimistic UI: remove immediately
      const optimistic = previous.filter((n) => n.id !== id);
      setLocalNotifications(optimistic);
      onNotificationsChange?.(optimistic);

      setDeletingIds((prev) => [...prev, id]);
      try {
        await API.delete(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
          data: { email, id },
        });
        toast.success('Notification deleted');
      } catch (err) {
        // revert UI on failure
        setLocalNotifications(previous);
        onNotificationsChange?.(previous);
        console.error(err);
        toast.error('Failed to delete notification');
      } finally {
        setDeletingIds((prev) => prev.filter((x) => x !== id));
      }
    },
    [localNotifications, deletingIds, resolvedRole, onNotificationsChange]
  );

  // Clear all notifications (optimistic)
  const handleClearAll = useCallback(async () => {
    if (!window.confirm('Are you sure you want to clear all notifications?')) return;

    const token = localStorage.getItem('jwt');
    const email = localStorage.getItem('email');
    if (!email) {
      toast.error('User email not found');
      return;
    }

    const endpoint = resolvedRole === 'MEMBER' ? '/member/clear-all-notification' : '/manager/clear-all-notification';
    const previous = localNotifications;

    // optimistic: clear UI immediately
    setClearing(true);
    setLocalNotifications([]);
    onNotificationsChange?.([]);

    try {
      await API.delete(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
        data: { email },
      });
      toast.success('All notifications cleared');
    } catch (err) {
      // revert on failure
      setLocalNotifications(previous);
      onNotificationsChange?.(previous);
      console.error(err);
      toast.error('Failed to clear notifications');
    } finally {
      setClearing(false);
    }
  }, [localNotifications, resolvedRole, onNotificationsChange]);

  // sort latest first for rendering
  const sortedNotifications = [...localNotifications].sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed top-0 right-0 h-full w-80 glass-effect border-l border-white/20 z-50 overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
                </div>
                <div className="flex space-x-2">
                  {localNotifications?.length > 0 && (
                    <Button variant="outline" size="sm" onClick={handleClearAll} disabled={clearing}>
                      {clearing ? 'Clearing...' : 'Clear All'}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={onClose}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Notifications List */}
              <div className="space-y-3">
                {sortedNotifications?.length > 0 ? (
                  sortedNotifications.map((notification, index) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.06 }}
                    >
                      <Card className="relative cursor-pointer transition-all duration-200 hover:shadow-md bg-blue-50 border-blue-200">
                        <CardContent className="p-4">
                          <button
                            onClick={() => handleDelete(notification.id)}
                            disabled={deletingIds.includes(notification.id)}
                            className={`absolute top-2 right-2 text-gray-400 hover:text-red-600 ${
                              deletingIds.includes(notification.id) ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            aria-label="Delete notification"
                          >
                            <X className="w-4 h-4" />
                          </button>

                          {/* Notification Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-sm font-medium text-gray-900 truncate">{notification.subject}</p>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                            <p className="text-xs text-gray-400">{formatDateTime(notification.time)}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No Notifications found</p>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
