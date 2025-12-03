'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  BellIcon,
  CheckIcon,
  TrashIcon,
  DocumentTextIcon,
  UserPlusIcon,
  ExclamationTriangleIcon,
  CurrencyPoundIcon,
} from '@heroicons/react/24/outline';
import { notificationsApi } from '@/lib/api';
import { useNotificationStore } from '@/lib/store';
import toast from 'react-hot-toast';

interface Notification {
  id: number;
  uuid: string;
  type: string;
  description: string;
  link?: string;
  markAsRead: boolean;
  sentAt: string;
  actionedBy?: {
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
  job?: {
    uuid: string;
    jobNickName: string;
  };
}

const typeIcons: Record<string, typeof DocumentTextIcon> = {
  contract_new: DocumentTextIcon,
  contract_accept: CheckIcon,
  contract_reject: ExclamationTriangleIcon,
  contract_live: DocumentTextIcon,
  connection_request: UserPlusIcon,
  connection_accepted: UserPlusIcon,
  new_defect: ExclamationTriangleIcon,
  defect_reply: ExclamationTriangleIcon,
  payment_due: CurrencyPoundIcon,
  default: BellIcon,
};

const typeColors: Record<string, { bg: string; text: string }> = {
  contract_new: { bg: 'bg-brand-500/10', text: 'text-brand-400' },
  contract_accept: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  contract_reject: { bg: 'bg-red-500/10', text: 'text-red-400' },
  contract_live: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  connection_request: { bg: 'bg-blue-500/10', text: 'text-blue-400' },
  connection_accepted: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  new_defect: { bg: 'bg-amber-500/10', text: 'text-amber-400' },
  defect_reply: { bg: 'bg-amber-500/10', text: 'text-amber-400' },
  payment_due: { bg: 'bg-blue-500/10', text: 'text-blue-400' },
  default: { bg: 'bg-slate-500/10', text: 'text-slate-400' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { setUnreadCount, clearUnread } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationsApi.list({ limit: 50 });
      setNotifications(response.data.data);
      setUnreadCount(response.data.meta.unreadCount);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, markAsRead: true } : n))
      );
      setUnreadCount(notifications.filter((n) => !n.markAsRead && n.id !== id).length);
    } catch (error) {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, markAsRead: true })));
      clearUnread();
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await notificationsApi.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const unreadCount = notifications.filter((n) => !n.markAsRead).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-slate-400 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllAsRead} className="btn-secondary btn-sm">
            <CheckIcon className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="card text-center py-16">
          <BellIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No notifications</h3>
          <p className="text-slate-400">You&apos;re all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification, i) => {
            const Icon = typeIcons[notification.type] || typeIcons.default;
            const colors = typeColors[notification.type] || typeColors.default;

            return (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`card p-4 relative group ${
                  !notification.markAsRead ? 'border-brand-500/30 bg-brand-500/5' : ''
                }`}
              >
                <div className="flex gap-4">
                  <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 ${colors.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={notification.link || '#'}
                      onClick={() => !notification.markAsRead && handleMarkAsRead(notification.id)}
                      className="block"
                    >
                      <p className={`text-sm ${notification.markAsRead ? 'text-slate-300' : 'text-white font-medium'}`}>
                        {notification.description}
                      </p>
                      {notification.job && (
                        <p className="text-sm text-slate-500 mt-1">
                          {notification.job.jobNickName}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 mt-2">
                        {format(new Date(notification.sentAt), 'MMM d, yyyy • h:mm a')}
                      </p>
                    </Link>
                  </div>
                  <div className="flex items-start gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!notification.markAsRead && (
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                        title="Mark as read"
                      >
                        <CheckIcon className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notification.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                      title="Delete"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {!notification.markAsRead && (
                  <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-brand-500" />
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

