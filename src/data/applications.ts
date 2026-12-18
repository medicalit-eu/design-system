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
export const applications: Application[] = [
  {
    approved: true,
    name: 'NG-SOS Portal',
    description: 'A web workspace for dispatchers to review and manage incidents.',
    technology: 'React, TypeScript, Bootstrap 5.3',
    coreVersion: '2.0.0 · Local pilot',
    overrides: ['app.spacer'],
    exceptions: ['Existing header themes and status colors remain under review.'],
  },
]
