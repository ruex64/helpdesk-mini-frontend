import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
      toast.error('Your session has expired. Please login again.');
    } else if (error.response?.status === 429) {
      toast.error('Too many requests. Please slow down.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (!error.response) {
      toast.error('Network error. Please check your connection.');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password, role) => api.post('/auth/register', { name, email, password, role }),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Tickets API
export const ticketsAPI = {
  getTickets: (params) => api.get('/tickets', { params }),
  getTicket: (id) => api.get(`/tickets/${id}`),
  createTicket: (data, idempotencyKey) => api.post('/tickets', data, {
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}
  }),
  updateTicket: (id, data) => api.patch(`/tickets/${id}`, data),
  addComment: (id, data) => api.post(`/tickets/${id}/comments`, data),
  getBreached: () => api.get('/tickets/sla/breached'),
  
  // Agent-specific endpoints
  assignTicket: (id, assignedTo) => api.post(`/tickets/${id}/assign`, { assignedTo }),
  changeStatus: (id, status) => api.post(`/tickets/${id}/status`, { status }),
  changePriority: (id, priority) => api.post(`/tickets/${id}/priority`, { priority }),
  getAgentDashboard: () => api.get('/tickets/agent/dashboard'),
  bulkAssign: (ticketIds, assignedTo) => api.post('/tickets/bulk/assign', { ticketIds, assignedTo }),
};

// Users API
export const usersAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getAgents: () => api.get('/users/agents'),
  updateUserRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
  updateUserStatus: (id, isActive) => api.patch(`/users/${id}/status`, { isActive }),
};