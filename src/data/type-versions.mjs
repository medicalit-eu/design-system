export const compactVersion = '0.920'
export const fontStylesheet = (family) =>
  family + '/fonts.css' + (family === 'compact' ? '?v=' + compactVersion : '')
