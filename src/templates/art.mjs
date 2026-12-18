// Abstract sound waves for the workshop example. These are illustrations, never marks.
export function waves({ inverse = false, compact = false, group = false } = {}) {
  const count = compact ? 19 : 47
  const lines = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1)
    const cycle = Math.cos(2 * Math.PI * t)
    const x = Math.round(130 + 340 * t)
    const y = Math.round(300 - 120 * t - 45 * Math.sin(2 * Math.PI * t))
    const color = inverse ? 'var(--ng-color-white)' : t < 0.5
      ? `color-mix(in srgb, var(--ng-color-dark-red) ${Math.round(t * 200)}%, var(--ng-color-maroon))`
      : `color-mix(in srgb, var(--ng-color-primary-red) ${Math.round(t * 200 - 100)}%, var(--ng-color-dark-red))`
    return `<ellipse cx="${x}" cy="${y}" rx="${Math.round(56 + 17 * cycle)}" ry="${Math.round(123 + 39 * cycle)}" transform="rotate(${Math.round(24 - 48 * t)} ${x} ${y})" style="stroke:${color}"/>`
  })
  const tag = group ? 'g' : 'svg'
  return `<${tag}${group ? '' : ' viewBox="0 0 600 480"'} fill="none" stroke-width="${compact ? 8 : 3.2}" aria-hidden="true">
  ${lines.join('\n  ')}
</${tag}>`
}
