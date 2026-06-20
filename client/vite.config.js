import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// FlixFusion: standard Vite + React setup. No proxy config needed here —
// the axios instance (services/axiosInstance.js) talks directly to the
// backend's full URL from VITE_API_BASE_URL, with credentials enabled so
// the httpOnly auth cookie travels with every request.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  // FlixFusion: Vitest reads its config from the same vite.config.js —
  // one less config file, and tests automatically inherit the same
  // module resolution / JSX transform as the real app, so there's no
  // risk of tests passing against a subtly different setup than what
  // actually ships.
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
    globals: true,
  },
});
