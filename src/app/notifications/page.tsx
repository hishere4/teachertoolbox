'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { getUserNotifications, markNotificationAsRead, markAllNotificationsAsRead, Notification } from '@/lib/notifications';

export default function NotificationsPage() {
  const { user, isLoaded } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadNotifications();
    }
  }, [user?.id]);

  const loadNotifications = async () => {
    if (!user?.id) return;
    setLoading(true);
    const data = await getUserNotifications(user.id);
    setNotifications(data);
    setLoading(false);
  };

  const handleMarkAsRead = async (id: string) => {
    const success = await markNotificationAsRead(id);
    if (success) {
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!user?.id) return;
    const success = await markAllNotificationsAsRead(user.id);
    if (success) {
      setNotifications(prev => 
        prev.map(n => ({ ...n, is_read: true }))
      );
    }
  };

  const getNotificationIcon = (type: string) => {
    const icons = {
      tool_approved: '✅',
      new_tool: '🆕',
      request_update: '📝',
      review_received: '⭐',
    };
    return icons[type as keyof typeof icons] || '📢';
  };

  if (!isLoaded) {
    return <div className="p-8">載入中...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-semibold mb-4">請先登入</h1>
          <Link href="/sign-in" className="text-blue-600 hover:underline">
            前往登入
          </Link>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
            返回儀表板
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">通知</h1>
            {unreadCount > 0 && (
              <p className="text-gray-600">你有 {unreadCount} 個未讀通知</p>
            )}
          </div>
          
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg"
            >
              全部標記為已讀
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">載入中...</div>
        ) : notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`bg-white rounded-lg shadow p-4 ${!notification.is_read ? 'border-l-4 border-blue-500' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className="text-2xl">{getNotificationIcon(notification.type)}</div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-semibold ${!notification.is_read ? 'text-gray-900' : 'text-gray-600'}`}>
                        {notification.title}
                      </h3>
                      
                      {!notification.is_read && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="text-sm text-blue-600 hover:underline"
                        >
                          標記為已讀
                        </button>
                      )}
                    </div>
                    
                    <p className="text-gray-600 mt-1">{notification.message}</p>
                    
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-gray-400">
                        {new Date(notification.created_at).toLocaleDateString('zh-HK')}
                      </span>
                      
                      {notification.link && (
                        <Link href={notification.link} className="text-sm text-blue-600 hover:underline">
                          查看詳情 →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <div className="text-4xl mb-4">🔔</div>
            <h3 className="text-lg font-semibold mb-2">暫時未有通知</h3>
            <p className="text-gray-500">有新消息時會喺呢度顯示</p>
          </div>
        )}
      </main>
    </div>
  );
}
