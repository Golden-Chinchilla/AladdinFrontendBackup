import type { StorybookConfig } from '@storybook/react-vite';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const getAbsolutePath = (value: string) => dirname(require.resolve(join(value, 'package.json')));

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(js|jsx|ts|tsx)'],
  addons: [
    getAbsolutePath('@storybook/addon-docs'),
    getAbsolutePath('@storybook/addon-onboarding'),
    getAbsolutePath('@storybook/addon-themes'),
  ],
  framework: {
    name: getAbsolutePath('@storybook/react-vite'),
    options: {},
  },
  viteFinal: async (config) => {
    config.css ??= {};

    // 复用 @aladdin/ui 的 PostCSS/Tailwind 配置
    const postcssModule = await import('@aladdin/ui/postcss.config');
    const postcssConfig = (postcssModule as any).default ?? postcssModule;
    const rawPlugins = (postcssConfig as any).plugins ?? [];

    const normalizedPlugins = Array.isArray(rawPlugins)
      ? rawPlugins
      : await Promise.all(
          Object.entries(rawPlugins).map(async ([specifier, options]) => {
            if (options === false) return null;
            const mod = await import(specifier as string);
            const plugin = 'default' in mod ? (mod as any).default : mod;
            return typeof plugin === 'function' ? plugin((options as any) ?? {}) : plugin;
          })
        );

    (config.css as any).postcss = {
      ...postcssConfig,
      plugins: (normalizedPlugins as any[]).filter(Boolean),
    };

    const docsPackages = ['@storybook/addon-docs', '@storybook/blocks', '@storybook/components'];

    config.build ??= {} as any;
    (config.build as any).rollupOptions = {
      ...((config.build as any).rollupOptions ?? {}),
      output: {
        ...((config.build as any).rollupOptions?.output ?? {}),
        manualChunks: (id: string) => {
          if (docsPackages.some((pkg) => id.includes(`/node_modules/${pkg}/`))) {
            return 'sb-docs';
          }

          return undefined;
        },
      },
    };

    return config;
  },
};

export default config;
