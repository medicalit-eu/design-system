import { colors, roles } from '../generated/catalog.json'

export const swatches = colors.map((color) => {
  const role = roles.find((item) => item.color === color.id)
  if (!role) throw new Error('Missing swatch role for ' + color.id)
  return { ...color, background: `var(--ng-${role.id})` }
})
