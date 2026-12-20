import type { StorybookConfig } from '@storybook/react-vite'

// The built Storybook lives next to the guide's downloads directory.
// Mirror that directory during standalone development without duplicating files in the release.
const fonts = (families: string[]) =>
  families
    .map((name) => '<link rel="stylesheet" href="../downloads/type-lab/v1/' + name + '/fonts.css">')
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
    head + fonts(['sans']) + '<style>img[alt="NG-SOS Design System"] { width: 124px }</style>',
  previewHead: (head) => head + fonts(['sans', 'signal', 'compact']),
  addons: ['@storybook/addon-a11y'],
  core: { disableTelemetry: true, disableProjectJson: true },
  async viteFinal(config) {
    // All assets must work under both /storybook/ and a GitHub Pages project path.
    return { ...config, base: './', publicDir: false }
  },
}

export default config
