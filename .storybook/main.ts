import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/product/stories/*.stories.tsx'],
  staticDirs: ['./notices'],
  addons: ['@storybook/addon-a11y'],
  core: { disableTelemetry: true, disableProjectJson: true },
  async viteFinal(config) {
    // All assets must work under both /storybook/ and a GitHub Pages project path.
    return { ...config, base: './', publicDir: false }
  },
}

export default config
