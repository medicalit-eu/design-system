import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Input } from '../controls'
import { Example as Frame } from './Example'

const meta = {
  title: 'Reference/Inputs',
  component: Input,
  args: { label: 'Document name' },
  parameters: { controls: { include: ['label'] } },
} satisfies Meta<typeof Input>
export default meta
type Story = StoryObj<typeof meta>

export const Example: Story = {
  render: function Validation(args) {
    const [value, setValue] = useState('')
    const [checked, setChecked] = useState(false)
    return (
      <Frame
        title="Inputs"
        use="Keep the label visible and mark a required field in advance. A short hint stays below the field. An error stands beside the label, so nothing moves."
        keys="Tab into the field. Press Enter to check the name. An empty submission returns focus to the field and explains the correction."
        code={
          '<Input required label="Document name" hint="Use up to 60 characters."\n  maxLength={60} error={error} />'
        }
      >
        <form
          className="ng-stack"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            setChecked(true)
            if (!value.trim()) event.currentTarget.querySelector('input')?.focus()
          }}
        >
          <Input
            {...args}
            required
            hint="Use up to 60 characters."
            maxLength={60}
            value={value}
            onChange={(event) => {
              setChecked(false)
              setValue(event.target.value)
            }}
            error={checked && !value.trim() ? 'Enter a name.' : undefined}
          />
          <div className="ng-actions">
            <span role="status">{checked && value.trim() ? 'Name accepted.' : ''}</span>
            <Button type="submit">Check name</Button>
          </div>
        </form>
      </Frame>
    )
  },
}

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Frame
      title="Input states"
      use="Keep the editable field full width. Use a disabled field only when the value cannot currently change."
      keys="Tab between editable fields. Each label and its hint or error are linked to the input."
      code={
        '<Input required label="Title" error="Enter a title." />\n<Input label="Format" defaultValue="A4" disabled />'
      }
    >
      <Input label="Author" hint="Use a public display name." />
      <Input required label="Title" error="Enter a title." />
      <Input label="Format" defaultValue="A4" disabled hint="Set by the template." />
    </Frame>
  ),
}
