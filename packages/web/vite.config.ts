import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Point to the root directory where your .env is
  envDir: '../../',
  // Allow Vite to read variables starting with PUBLIC_ (Astro convention)
  envPrefix: 'PUBLIC_',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 4321,
  }
});
