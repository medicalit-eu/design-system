import type { StorybookConfig } from '@storybook/react-vite'
import { fontStylesheet } from '../src/data/type-versions.mjs'

// The built Storybook lives next to the guide's downloads directory.
// Mirror that directory during standalone development without duplicating files in the release.
const fonts = (families: string[]) =>
  families
    .map((name) => '<link rel="stylesheet" href="../downloads/type-lab/v1/' + fontStylesheet(name) + '">')
    .join('\n')

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/product/stories/*.stories.tsx'],
  staticDirs: (_dirs, { configType }) => [
    './notices',
    ...(configType === 'DEVELOPMENT' ? [{ from: '../public/downloads', to: '/downloads' }] : []),
  ],
  // At this width Storybook leaves at least one N of clear space around the horizontal logo.
  managerHead: (head) =>
    head +
    '<meta name="color-scheme" content="light dark">' +
    fonts(['sans']) +
    '<style>img[alt="NG-SOS Design System"] { width: 124px }</style>',
  // The frames demonstrate the actual product colors on a fixed light canvas.
  previewHead: (head) =>
    head + '<meta name="color-scheme" content="only light">' + fonts(['sans', 'signal', 'compact']),
  addons: ['@storybook/addon-a11y'],
  core: { disableTelemetry: true, disableProjectJson: true },
  async viteFinal(config) {
    // All assets must work under both /storybook/ and a GitHub Pages project path.
    return { ...config, base: './', publicDir: false }
  },
}

export default config
