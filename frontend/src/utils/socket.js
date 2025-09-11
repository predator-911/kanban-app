import io from 'socket.io-client';

let socket;

const createSocket = () => {
  const token = localStorage.getItem('token');
  const serverURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  
  socket = io(serverURL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    maxReconnectionAttempts: 5
  });

  socket.on('connect', () => {
    console.log('Socket connected successfully');
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  socket.on('reconnect', (attemptNumber) => {
    console.log('Socket reconnected after', attemptNumber, 'attempts');
  });

  socket.on('reconnect_error', (error) => {
    console.error('Socket reconnection error:', error);
  });

  socket.on('reconnect_failed', () => {
    console.error('Socket failed to reconnect after maximum attempts');
  });

  return socket;
};

// Initialize socket when token is available
const initializeSocket = () => {
  if (!socket || socket.disconnected) {
    socket = createSocket();
  }
  return socket;
};

// Reconnect socket with new token
const reconnectSocket = () => {
  if (socket) {
    socket.disconnect();
  }
  socket = createSocket();
  return socket;
};

// Get current socket instance
const getSocket = () => {
  if (!socket) {
    return initializeSocket();
  }
  return socket;
};

export default getSocket();
export { initializeSocket, reconnectSocket, getSocket };