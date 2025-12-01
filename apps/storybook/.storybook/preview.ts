import type { Preview } from '@storybook/react';
import { withThemeByClassName } from '@storybook/addon-themes';

// 引入 UI 包的全局样式（Tailwind 层）
import '@aladdin/ui/globals.css';

const preview: Preview = {
  decorators: [
    withThemeByClassName({
      themes: {
        light: 'light',
        dark: 'dark',
      },
      defaultTheme: 'light',
    }),
  ],
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
