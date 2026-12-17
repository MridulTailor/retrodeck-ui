import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync, readFileSync } from 'fs';
import { resolve } from 'path';

function llmsTxtPlugin(): Plugin {
  const files = ['llms.txt', 'llms-full.txt'] as const;
  return {
    name: 'retrodeck-llms-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url ?? '').split('?')[0].replace(/^\/+/, '');
        if ((files as readonly string[]).includes(cleanUrl)) {
          const filePath = resolve(import.meta.dirname, cleanUrl);
          if (existsSync(filePath)) {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.end(readFileSync(filePath, 'utf-8'));
            return;
          }
        }
        next();
      });
    },
    writeBundle(options) {
      const outDir = options.dir
        ? resolve(options.dir)
        : resolve(import.meta.dirname, 'demo/demo-dist');
      for (const name of files) {
        const src = resolve(import.meta.dirname, name);
        if (existsSync(src)) {
          copyFileSync(src, resolve(outDir, name));
        }
      }
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), llmsTxtPlugin()],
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
