import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { writeFileSync } from 'fs';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    react(),
    dts({
      tsconfigPath: resolve(import.meta.dirname, 'tsconfig.lib.json'),
      insertTypesEntry: true,
      outDir: 'dist',
    }),
    {
      name: 'emit-css-dts',
      closeBundle() {
        writeFileSync(
          resolve(import.meta.dirname, 'dist/styles.d.ts'),
          'export {};\n'
        );
      },
    },
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: 16384,
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        primitives: resolve(import.meta.dirname, 'src/components/primitives/index.ts'),
        player: resolve(import.meta.dirname, 'src/components/player/index.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) =>
        `${entryName}.${format === 'es' ? 'mjs' : 'cjs'}`,
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            return 'styles.css';
          }
          return assetInfo.name ?? 'asset';
        },
      },
    },
  },
});
