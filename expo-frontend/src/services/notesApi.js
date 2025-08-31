import axios from 'axios';

// Configure the base URL for your backend API
// Auto-detect the appropriate URL based on environment
const getBaseURL = () => {
  // For web/browser testing
  if (typeof window !== 'undefined') {
    return 'http://localhost:3000/api';
  }
  
  // For Android emulator
  if (__DEV__) {
    return 'http://10.0.2.2:3000/api';
  }
  
  // For production or physical device, change this to your deployed backend URL
  return 'http://localhost:3000/api';
};

const BASE_URL = getBaseURL();

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const notesApi = {
  // Get all notes
  getAllNotes: async (search = '') => {
    try {
      const params = search ? { search } : {};
      const response = await api.get('/notes', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch notes');
    }
  },

  // Get single note by ID
  getNoteById: async (id) => {
    try {
      const response = await api.get(`/notes/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch note');
    }
  },

  // Create new note
  createNote: async (noteData) => {
    try {
      const response = await api.post('/notes', noteData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to create note');
    }
  },

  // Update note
  updateNote: async (id, noteData) => {
    try {
      const response = await api.put(`/notes/${id}`, noteData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to update note');
    }
  },

  // Delete note
  deleteNote: async (id) => {
    try {
      const response = await api.delete(`/notes/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to delete note');
    }
  },

  // Toggle pin status
  togglePin: async (id) => {
    try {
      const response = await api.patch(`/notes/${id}/pin`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to toggle pin status');
    }
  },

  // Health check
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('Backend server is not reachable');
    }
  },
};

export default notesApi;