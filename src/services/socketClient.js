import { io } from 'socket.io-client';
import { TOKEN_STORAGE_KEY } from './apiClient';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socketInstance = null;

/**
 * Returns a shared Socket.IO client authenticated with the user's JWT.
 */
export function getSocketClient() {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);

  if (socketInstance) {
    if (socketInstance.auth?.token !== token) {
      socketInstance.auth = { token };
      if (socketInstance.connected) {
        socketInstance.disconnect();
      }
      socketInstance.connect();
    }
    return socketInstance;
  }

  socketInstance = io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
  });

  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
