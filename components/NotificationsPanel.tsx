import React, { useEffect, useState } from 'react';
import { AppNotification } from '../types';
import { getMyNotifications, markNotificationRead } from '../services/applicationService';
import { auth } from '../services/firebase';

// In-app notifications for application events (new application / status change).
const NotificationsPanel: React.FC<{ refreshKey?: number }> = ({ refreshKey = 0 }) => {
    const [items, setItems] = useState<AppNotification[]>([]);

    useEffect(() => {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        getMyNotifications(uid).then(setItems).catch(error => console.error('Failed to load notifications', error));
    }, [refreshKey]);

    const markRead = async (id: string) => {
        setItems(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
        try {
            await markNotificationRead(id);
        } catch (error) {
            console.error('Failed to mark notification as read', error);
        }
    };

    const unread = items.filter(n => !n.read).length;
    if (items.length === 0) return null;

    return (
        <div className="mb-6 rounded-lg border border-indigo-100 bg-indigo-50 p-4">
            <h3 className="text-sm font-bold text-indigo-900">
                Notifications {unread > 0 && <span className="ml-1 rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">{unread} new</span>}
            </h3>
            <ul className="mt-2 space-y-1">
                {items.slice(0, 5).map(n => (
                    <li key={n.id} className="flex items-center justify-between gap-3 text-sm text-indigo-900">
                        <span className={n.read ? 'text-gray-500' : 'font-semibold'}>{n.message}</span>
                        {!n.read && (
                            <button onClick={() => markRead(n.id)} className="shrink-0 text-xs font-medium text-indigo-600 hover:text-indigo-800">
                                Mark read
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default NotificationsPanel;
