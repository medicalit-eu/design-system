import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'
import { colors, roles, declarations } from '../src/generated/catalog.json'

// Storybook's manager needs resolved colors for its own theme calculations.
const palette = Object.fromEntries(colors.map((item) => [item.id, item.hex]))
const role = Object.fromEntries(roles.map((item) => [item.id, palette[item.color]]))

addons.setConfig({
  layoutCustomisations: {
    showPanel: (state, defaultValue) =>
      state.storyId?.startsWith('portal-workspace--') ? false : defaultValue,
  },
  theme: create({
    base: 'light',
    brandTitle: 'NG-SOS Design System',
    brandUrl: '../',
    brandTarget: '_self',
    colorPrimary: role.accent,
    colorSecondary: role.accent,
    appBg: role['surface-subtle'],
    appContentBg: role.surface,
    appBorderColor: role.border,
    textColor: role.text,
    textInverseColor: role['on-accent'],
    barSelectedColor: role.accent,
    fontBase: declarations['--ng-font-sans'],
    fontCode: declarations['--ng-font-mono'],
  }),
})
