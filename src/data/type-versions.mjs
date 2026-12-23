export const compactVersion = '0.921'
export const textVersion = '0.911'
export const fontRevision = (family) => '?v=' + (family === 'compact' ? compactVersion : textVersion)
export const fontStylesheet = (family) => family + '/fonts.css' + fontRevision(family)
