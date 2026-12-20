import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'
import { colors, roles, declarations } from '../src/generated/catalog.json'
import { logos } from '../src/generated/press.json'

// Storybook's manager needs resolved colors for its own theme calculations.
const palette = Object.fromEntries(colors.map((item) => [item.id, item.hex]))
const role = Object.fromEntries(roles.map((item) => [item.id, palette[item.color]]))

const scheme = window.matchMedia('(prefers-color-scheme: dark)')
function guideTheme(dark: boolean) {
  const master = logos.find((logo) => logo.id === (dark ? 'white-on-dark' : 'primary-on-light'))
  const accent = dark ? '#ff8393' : role.accent
  const background = dark ? '#16191d' : role['surface-subtle']
  const text = dark ? palette.background : role.text
  return create({
    base: dark ? 'dark' : 'light',
    brandTitle: 'NG-SOS Design System',
    brandImage: master ? '../' + master.svg : undefined,
    brandUrl: '../',
    brandTarget: '_self',
    colorPrimary: accent,
    colorSecondary: accent,
    appBg: background,
    appContentBg: dark ? palette['text-primary'] : role.surface,
    appBorderColor: dark ? '#64717e' : role.border,
    textColor: text,
    textInverseColor: dark ? background : role['on-accent'],
    barSelectedColor: accent,
    fontBase: declarations['--ng-font-sans'],
    fontCode: declarations['--ng-font-mono'],
  })
}

addons.setConfig({
  layoutCustomisations: {
    showPanel: (state, defaultValue) =>
      state.storyId?.startsWith('portal-workspace--') ? false : defaultValue,
  },
  theme: guideTheme(scheme.matches),
})
scheme.addEventListener('change', ({ matches }) => addons.setConfig({ theme: guideTheme(matches) }))
