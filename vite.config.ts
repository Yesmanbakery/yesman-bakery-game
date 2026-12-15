import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves the app from a repository subpath; Vercel serves it at the domain root.
  base: process.env.VERCEL ? '/' : '/yesman-bakery-game/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three';
          if (id.includes('/node_modules/react')) return 'react-vendor';
        },
      },
    },
  },
});
