import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  build: {
    outDir: 'dist/client',
  },
  optimizeDeps: {
    include: ['react', 'react-dom/client'],
  },
  server: {
    // This machine only: a dev server reachable from the network can be made to run code (GHSA-p4f5-76q4-ffq7).
    host: '127.0.0.1',
    warmup: {
      clientFiles: ['./src/main.jsx'],
    },
  },
  plugins: [react()],
});
