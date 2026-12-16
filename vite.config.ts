import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  root: resolve(import.meta.dirname, 'demo'),
  resolve: {
    alias: {
      'retrodeck-ui/styles.css': resolve(import.meta.dirname, 'src/styles/index.css'),
      'retrodeck-ui/primitives': resolve(import.meta.dirname, 'src/components/primitives/index.ts'),
      'retrodeck-ui/player': resolve(import.meta.dirname, 'src/components/player/index.ts'),
      'retrodeck-ui': resolve(import.meta.dirname, 'src/index.ts'),
    },
  },
  test: {
    root: import.meta.dirname,
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
});
