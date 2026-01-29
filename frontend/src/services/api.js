import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' }, timeout: 30000 });

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

export const trainersApi = {
  getAll: (params) => api.get('/trainers', { params }),
  getById: (id) => api.get(`/trainers/${id}`),
  create: (data) => api.post('/trainers', data),
  update: (id, data) => api.put(`/trainers/${id}`, data),
  delete: (id) => api.delete(`/trainers/${id}`),
  uploadPhoto: (id, formData) => api.post(`/trainers/${id}/photo`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
};

export const contractTypesApi = {
  getAll: () => api.get('/contract-types'),
  create: (data) => api.post('/contract-types', data),
  update: (id, data) => api.put(`/contract-types/${id}`, data),
  delete: (id) => api.delete(`/contract-types/${id}`)
};

export const departmentsApi = {
  getAll: () => api.get('/departments'),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`)
};

export const skillsApi = {
  getAll: () => api.get('/skills'),
  getCategories: () => api.get('/skills/categories'),
  create: (data) => api.post('/skills', data),
  update: (id, data) => api.put(`/skills/${id}`, data),
  delete: (id) => api.delete(`/skills/${id}`)
};

export const usersApi = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
};

export const statsApi = {
  getDashboard: () => api.get('/stats/dashboard'),
  getTrainerStats: (id) => api.get(`/stats/trainers/${id}`)
};

export const dataApi = {
  importTrainers: (formData) => api.post('/data/import/trainers', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  exportTrainers: () => api.get('/data/export/trainers', { responseType: 'blob' }),
  getTemplate: () => api.get('/data/import/template', { responseType: 'blob' })
};
