import { io } from 'socket.io-client';
import api from './api';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const chatService = {
  // REST API: Get past chat messages
  getMessages: async (projectId) => {
    const res = await api.get(`/chat/${projectId}`);
    return res.data;
  },

  // REST API: Fallback send message
  sendMessageRest: async (projectId, content) => {
    const res = await api.post(`/chat/${projectId}`, { content });
    return res.data;
  },

  // Socket.IO: Initialize socket connection with JWT auth
  createSocketConnection: (token) => {
    if (!token) {
      token = localStorage.getItem('teamforge_token');
    }

    return io(SOCKET_URL, {
      auth: { token },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  },
};

export default chatService;
