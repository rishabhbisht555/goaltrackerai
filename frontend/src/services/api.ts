import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authApi = {
  login: (data: any) => api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

// Roadmaps API
export const roadmapsApi = {
  create: (data: any) => api.post('/roadmaps', data),
  getAll: () => api.get('/roadmaps'),
  getById: (id: string) => api.get(`/roadmaps/${id}`),
  update: (id: string, data: any) => api.patch(`/roadmaps/${id}`, data),
  delete: (id: string) => api.delete(`/roadmaps/${id}`),
  getSchedule: (roadmapId: string) => api.get(`/roadmaps/${roadmapId}/schedule`),
  getAnalytics: (roadmapId: string) => api.get(`/roadmaps/${roadmapId}/analytics`),
};

// Tasks API
export const tasksApi = {
  getByRoadmap: (roadmapId: string) => api.get(`/roadmaps/${roadmapId}/tasks`),
  createTask: (roadmapId: string, data: any) => api.post(`/roadmaps/${roadmapId}/tasks`, data),
  updateTask: (taskId: string, data: any) => api.patch(`/roadmaps/tasks/${taskId}`, data),
  completeTask: (taskId: string) => api.patch(`/roadmaps/tasks/${taskId}/complete`),
  deleteTask: (taskId: string) => api.delete(`/roadmaps/tasks/${taskId}`),
};

// Legacy aliases (kept for backwards-compat)
export const schedulerApi = {
  getSchedule: (roadmapId: string) => roadmapsApi.getSchedule(roadmapId),
  completeDay: (roadmapId: string, data: any) => api.post(`/roadmaps/${roadmapId}/complete-day`, data),
};

export const analyticsApi = {
  getAnalytics: (roadmapId: string) => roadmapsApi.getAnalytics(roadmapId),
};
