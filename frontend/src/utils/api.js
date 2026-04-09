import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

export const company = {
  get: () => API.get('/company'),
  save: (data) => API.post('/company', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const customers = {
  list: (q) => API.get('/customers', { params: { q } }),
  get: (id) => API.get(`/customers/${id}`),
  create: (d) => API.post('/customers', d),
  update: (id, d) => API.put(`/customers/${id}`, d),
  delete: (id) => API.delete(`/customers/${id}`),
};

export const products = {
  list: (q) => API.get('/products', { params: { q } }),
  get: (id) => API.get(`/products/${id}`),
  create: (d) => API.post('/products', d),
  update: (id, d) => API.put(`/products/${id}`, d),
  delete: (id) => API.delete(`/products/${id}`),
};

export const invoices = {
  list: (params) => API.get('/invoices', { params }),
  get: (id) => API.get(`/invoices/${id}`),
  create: (d) => API.post('/invoices', d),
  update: (id, d) => API.put(`/invoices/${id}`, d),
  updateStatus: (id, status) => API.patch(`/invoices/${id}/status`, { status }),
  delete: (id) => API.delete(`/invoices/${id}`),
  stats: () => API.get('/invoices/stats/summary'),
};

export default API;
