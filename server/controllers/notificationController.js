import { Notification } from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyNotifications = asyncHandler(async (req, res) => {
  const list = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({
    ok: true,
    notifications: list.map((n) => ({
      id: n._id.toString(),
      type: n.type,
      title: n.title,
      detail: n.message,
      to: n.link,
      unread: !n.isRead,
      createdAt: n.createdAt,
    })),
  });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { userId: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );
  res.json({ ok: true });
});

export const markOneRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: { isRead: true } }
  );
  res.json({ ok: true });
});
