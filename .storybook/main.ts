import type { StorybookConfig } from '@storybook/react-vite';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/react-vite',
    options: {
      builder: {
        // Isolate from demo/vite.config.ts (`root: 'demo'`) so Storybook resolves paths from repo root.
        viteConfigPath: resolve(__dirname, 'vite.storybook.config.ts'),
      },
    },
  },
  viteFinal(viteConfig) {
    viteConfig.resolve = viteConfig.resolve ?? {};
    viteConfig.resolve.alias = {
      ...viteConfig.resolve.alias,
      'retrodeck-ui/styles.css': resolve(rootDir, 'src/styles/index.css'),
      'retrodeck-ui/primitives': resolve(rootDir, 'src/components/primitives/index.ts'),
      'retrodeck-ui/player': resolve(rootDir, 'src/components/player/index.ts'),
      'retrodeck-ui': resolve(rootDir, 'src/index.ts'),
    };
    return viteConfig;
  },
};

export default config;
