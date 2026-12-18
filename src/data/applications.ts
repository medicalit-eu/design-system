export type Application = {
  approved: true
  name: string
  description: string
  technology: string
  coreVersion: string
  overrides: string[]
  exceptions: string[]
  storybook?: { public: true; url: `https://${string}` }
}

// Only metadata cleared for public release belongs in this repository.
export const applications: Application[] = []
