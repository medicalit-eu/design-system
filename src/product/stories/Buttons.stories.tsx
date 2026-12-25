import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../controls'
import { Example as Frame } from './Example'

const meta = {
  title: 'Reference/Buttons',
  component: Button,
  args: { children: 'Save draft', variant: 'primary', disabled: false },
  parameters: { controls: { include: ['children', 'disabled', 'variant'] } },
  argTypes: { variant: { control: 'radio', options: ['primary', 'secondary'] } },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Example: Story = {
  render: function Save(args) {
    const [busy, setBusy] = useState(false)
    const [result, setResult] = useState('')
    return (
      <Frame
        title="Buttons"
        use="Give the primary action a short verb and object. Keep secondary actions quieter. Reserve danger for destructive actions such as permanent deletion."
        keys="Tab to the button. Enter or Space starts a simulated save. Focus stays on the button and repeated activation is blocked while saving."
        code={'<Button busy={saving} onClick={save}>\n  {saving ? "Saving…" : "Save draft"}\n</Button>'}
      >
        <Button
          {...args}
          busy={busy}
          onClick={() => {
            setBusy(true)
            setResult('Saving draft…')
            setTimeout(() => {
              setBusy(false)
              setResult('Draft saved.')
            }, 1000)
          }}
        >
          {busy ? 'Saving…' : args.children}
        </Button>
        <span role="status">{result}</span>
      </Frame>
    )
  },
}

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Frame
      title="Button states"
      use="Use a progress label during work. Explain why an action is unavailable nearby."
      keys="Tab reveals the focus ring and skips the disabled action. Buttons wrap onto another line on small screens."
      code={
        '<Button variant="secondary">Cancel</Button>\n<Button busy>Saving…</Button>\n<Button disabled aria-describedby="export-help">Export</Button>\n<span id="export-help">Export becomes available after review.</span>'
      }
    >
      <div className="ng-actions">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
        <Button busy>Saving…</Button>
        <Button disabled aria-describedby="export-help">
          Export
        </Button>
      </div>
      <span id="export-help" className="ng-note">
        Export becomes available after review.
      </span>
    </Frame>
  ),
}
