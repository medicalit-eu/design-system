import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert, Badge, Button } from '../controls'
import { Example as Frame } from './Example'

const meta = {
  title: 'Reference/Feedback',
  component: Alert,
  parameters: { controls: { include: ['children'] } },
} satisfies Meta<typeof Alert>
export default meta

export const Example: StoryObj<typeof meta> = {
  args: { children: 'Your draft is ready to preview.' },
  render: function Retry({ children }) {
    const [failed, setFailed] = useState(true)
    return (
      <Frame
        title="Alerts and badges"
        use="Name the state in text. Pair neutral text with a distinct icon and a subtle status tint. Reserve an assertive alert for an error that needs attention."
        keys="The alert and badge are passive. Tab to Retry preview and activate it to replace the error with a polite status. Messages wrap at narrow widths."
        code={'<Badge>Draft</Badge>\n<Alert tone="error">Preview failed. Try again.</Alert>'}
      >
        <div className="ng-heading">
          Workshop notes <Badge>Draft</Badge>
        </div>
        {failed ? (
          <Alert tone="error">Preview failed. Check the file and try again.</Alert>
        ) : (
          <Alert>{children}</Alert>
        )}
        <Button variant="secondary" onClick={() => setFailed(!failed)}>
          {failed ? 'Retry preview' : 'Simulate error'}
        </Button>
        <span className="ng-note">Document feedback only. Operational states require separate review.</span>
      </Frame>
    )
  },
}
