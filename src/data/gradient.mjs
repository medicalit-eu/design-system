export function brandGradient(declarations) {
  return declarations['--ng-gradient'].replace(/var\((--ng-color-[a-z-]+)\)/g, (_, role) => declarations[role])
}
