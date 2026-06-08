import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('axp_admin_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('axp_admin_token');
      localStorage.removeItem('axp_admin_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export default api;

export const adminLogin = (data) => api.post('/auth/login', data);
export const getStats = () => api.get('/admin/stats');
export const getUsers = (p) => api.get('/admin/users', { params: p });
export const updateUser = (id, d) => api.put(`/admin/users/${id}`, d);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
export const getAdminCars = (p) => api.get('/admin/cars', { params: p });
export const updateAdminCar = (id, d) => api.put(`/admin/cars/${id}`, d);
export const deleteAdminCar = (id) => api.delete(`/admin/cars/${id}`);
export const getAdminBikes = (p) => api.get('/admin/bikes', { params: p });
export const updateAdminBike = (id, d) => api.put(`/admin/bikes/${id}`, d);
export const deleteAdminBike = (id) => api.delete(`/admin/bikes/${id}`);
export const getAdminBlogs = (p) => api.get('/admin/blogs', { params: p });
export const createBlog = (d) => api.post('/blogs', d);
export const updateBlog = (id, d) => api.put(`/blogs/${id}`, d);
export const deleteBlog = (id) => api.delete(`/blogs/${id}`);
export const getAdminInspections = (p) => api.get('/admin/inspections', { params: p });
export const updateInspection = (id, d) => api.put(`/inspections/${id}`, d);
export const getAdminDealers = (p) => api.get('/admin/dealers', { params: p });
export const updateDealer = (id, d) => api.put(`/dealers/${id}`, d);
