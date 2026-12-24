import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8010',
        changeOrigin: true,
      },
      '/feturtles-api': {
        target: 'http://10.4.21.219:8611',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/feturtles-api/, ''),
      },
    },
  },
});
