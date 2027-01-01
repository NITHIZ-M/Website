import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base ensures the same build works on both GitHub Pages (/Website/) and Vercel (/)
  base: './',
  plugins: [react()],
  build: {
    sourcemap: false,
    outDir: 'dist',
    assetsDir: 'assets',
  },
  server: {
    port: 5173,
    host: true,
  },
});
