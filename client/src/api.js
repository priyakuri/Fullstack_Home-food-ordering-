import axios from 'axios';

export const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const NO_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#ffedd5"/><text x="50%" y="50%" fill="#c2410c" font-size="18" text-anchor="middle" dominant-baseline="middle">No Image</text></svg>'
  );

export const imgUrl = (name) => (name ? `${BASE}/uploads/${name}` : NO_IMG);
export const onImgError = (e) => { e.target.onerror = null; e.target.src = NO_IMG; };

const api = axios.create({ baseURL: `${BASE}/api` });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
