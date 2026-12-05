import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE is set only by the GitHub Pages workflow (e.g. /repo-name/). Vercel and local use '/'
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
  server: { port: 5173 },
});
