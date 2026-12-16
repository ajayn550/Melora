import { Notification } from '../models/Notification.js';

let ioInstance = null;

export function setSocketIO(io) {
  ioInstance = io;
}

/**
 * Persists a Notification in MongoDB and emits a live Socket.IO event if online.
 */
export async function createNotification({ userId, type = 'system', title, message, link = '/' }) {
  if (!userId) return null;

  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    link,
  });

  if (ioInstance) {
    ioInstance.to(`user:${userId.toString()}`).emit('new_notification', {
      id: notification._id.toString(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      link: notification.link,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
    });
  }

  return notification;
}
