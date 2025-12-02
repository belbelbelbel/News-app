import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'breaking' | 'news' | 'system' | 'update';
  read: boolean;
  timestamp: string;
  articleId?: string;
  link?: string;
}

const NOTIFICATIONS_KEY = 'notifications';

// Get all notifications
export const getNotifications = async (): Promise<Notification[]> => {
  try {
    const notifications = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
    return notifications ? JSON.parse(notifications) : [];
  } catch (error) {
    console.error('Error getting notifications:', error);
    return [];
  }
};

// Add a new notification
export const addNotification = async (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): Promise<boolean> => {
  try {
    const existingNotifications = await getNotifications();
    const newNotification: Notification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    const updatedNotifications = [newNotification, ...existingNotifications];
    // Keep only last 100 notifications
    const limitedNotifications = updatedNotifications.slice(0, 100);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(limitedNotifications));
    return true;
  } catch (error) {
    console.error('Error adding notification:', error);
    return false;
  }
};

// Mark notification as read
export const markAsRead = async (notificationId: string): Promise<boolean> => {
  try {
    const notifications = await getNotifications();
    const updatedNotifications = notifications.map(notif =>
      notif.id === notificationId ? { ...notif, read: true } : notif
    );
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedNotifications));
    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
};

// Mark all notifications as read
export const markAllAsRead = async (): Promise<boolean> => {
  try {
    const notifications = await getNotifications();
    const updatedNotifications = notifications.map(notif => ({ ...notif, read: true }));
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedNotifications));
    return true;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return false;
  }
};

// Delete a notification
export const deleteNotification = async (notificationId: string): Promise<boolean> => {
  try {
    const notifications = await getNotifications();
    const updatedNotifications = notifications.filter(notif => notif.id !== notificationId);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedNotifications));
    return true;
  } catch (error) {
    console.error('Error deleting notification:', error);
    return false;
  }
};

// Clear all notifications
export const clearAllNotifications = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing notifications:', error);
    return false;
  }
};

// Get unread count
export const getUnreadCount = async (): Promise<number> => {
  try {
    const notifications = await getNotifications();
    return notifications.filter(notif => !notif.read).length;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
};

