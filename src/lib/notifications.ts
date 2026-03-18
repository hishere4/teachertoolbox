import { supabase } from './supabase';

export interface Notification {
  id: string;
  user_id: string;
  type: 'tool_approved' | 'new_tool' | 'request_update' | 'review_received';
  title: string;
  message: string;
  link?: string;
  is_read: boolean;
  created_at: string;
}

// 創建通知
export async function createNotification(notification: {
  userId: string;
  type: Notification['type'];
  title: string;
  message: string;
  link?: string;
}) {
  const { error } = await supabase.from('notifications').insert({
    user_id: notification.userId,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    link: notification.link,
    is_read: false,
  });

  if (error) {
    console.error('Error creating notification:', error);
    return false;
  }

  return true;
}

// 獲取用戶通知
export async function getUserNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }

  return data || [];
}

// 標記通知為已讀
export async function markNotificationAsRead(notificationId: string): Promise<boolean> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);

  return !error;
}

// 標記所有通知為已讀
export async function markAllNotificationsAsRead(userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  return !error;
}

// 獲取未讀通知數量
export async function getUnreadCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) {
    console.error('Error fetching unread count:', error);
    return 0;
  }

  return count || 0;
}
