import axios from 'axios';

// Backend address: set VITE_API_URL on Vercel / GitHub, falls back to localhost for local work
export const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const NO_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#ffedd5"/><text x="50%" y="50%" fill="#c2410c" font-size="18" text-anchor="middle" dominant-baseline="middle">No Image</text></svg>'
  );

// Photo address for a dish:
//  'dishes/x.jpg' -> shipped with the frontend (works on Vercel and GitHub Pages)
//  'db'           -> uploaded from the admin panel, stored in MongoDB
//  other name     -> old file inside server/uploads
export const imgUrl = (dish) => {
  const img = dish && dish.image;
  if (!img) return NO_IMG;
  if (img.startsWith('dishes/')) return `${import.meta.env.BASE_URL}${img}`;
  if (img === 'db') return `${BASE}/api/dishes/${dish._id}/image?v=${encodeURIComponent(dish.updatedAt || '')}`;
  return `${BASE}/uploads/${img}`;
};
export const onImgError = (e) => { e.target.onerror = null; e.target.src = NO_IMG; };

const api = axios.create({ baseURL: `${BASE}/api` });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
