import type { Preview } from '@storybook/react-vite'
import '../src/generated/tokens.css'
import '@fontsource/open-sans/latin-400.css'
import '@fontsource/open-sans/latin-600.css'
import '../src/product/controls.css'
import '../src/product/stories/preview.css'

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
    options: {
      storySort: {
        order: [
          'Patterns',
          'Reference',
          ['Buttons', 'Inputs', 'Feedback', 'Cards', 'Tables', 'Dialogs', 'Patterns'],
        ],
      },
    },
  },
}

export default preview
