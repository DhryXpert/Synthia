export const BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const API_PATHS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    ME: '/api/auth/me',
    PREFERENCES: '/api/auth/preferences',
  },
  CONVERSATIONS: {
    LIST: '/api/conversations',
    CREATE: '/api/conversations',
    MESSAGES: (id: string) => `/api/conversations/${id}/messages`,
    UPDATE: (id: string) => `/api/conversations/${id}`,
    DELETE: (id: string) => `/api/conversations/${id}`,
  },
  CHAT: {
    SEND_MESSAGE: '/api/chat/message',
    RATE_MESSAGE: (id: string) => `/api/chat/messages/${id}/rating`,
  },
};
