// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve('./src'),
        '@/components': path.resolve('./src/components'),
        '@/lib': path.resolve('./src/lib'),
        '@/hooks': path.resolve('./src/hooks'),
        '@/types': path.resolve('./src/types'),
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client'],
      esbuildOptions: {
        target: 'esnext',
      },
    },
  },
});
