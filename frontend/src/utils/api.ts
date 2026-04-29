import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    try {
      const auth = JSON.parse(localStorage.getItem('hanexis-auth') || '{}');
      const token = auth?.state?.token;
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch {}
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('hanexis-auth');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

export const leadsApi = {
  getAll: (params?: object) => api.get('/leads', { params }),
  getOne: (id: string) => api.get(`/leads/${id}`),
  getStats: () => api.get('/leads/stats'),
  create: (data: object) => api.post('/leads', data),
  update: (id: string, data: object) => api.put(`/leads/${id}`, data),
  delete: (id: string) => api.delete(`/leads/${id}`),
  bulkImport: (leads: object[]) => api.post('/leads/bulk-import', { leads }),
};

export const aiApi = {
  generateMessage: (data: object) => api.post('/ai/generate', data),
  getPrompts: () => api.get('/ai/prompts'),
};

export default api;
