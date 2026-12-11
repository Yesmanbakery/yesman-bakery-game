import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/yesman-bakery-game/',
  plugins: [react()],
});
