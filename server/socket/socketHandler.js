import jwt from 'jsonwebtoken';

/**
 * Configures Socket.IO rooms for real-time buyer-seller messaging and notifications.
 */
export function registerSocketHandlers(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next();
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
    } catch {
      // Allow socket connection without room auto-join if token is expired
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    socket.on('join_conversation', (conversationKey) => {
      if (conversationKey) {
        socket.join(`conv:${conversationKey}`);
      }
    });

    socket.on('leave_conversation', (conversationKey) => {
      if (conversationKey) {
        socket.leave(`conv:${conversationKey}`);
      }
    });
  });
}
