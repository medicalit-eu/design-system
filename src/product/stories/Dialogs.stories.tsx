import { useState } from 'react'
import { expect } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Dialog } from '../controls'
import { Example as Frame } from './Example'

const meta = {
  title: 'Reference/Dialogs',
  component: Dialog,
  args: {
    trigger: 'Open dialog',
    title: 'Archive this draft?',
    children: 'Move the sample draft to the archive. You can restore it later.',
    confirm: 'Confirm',
    onConfirm: () => {},
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Example: Story = {
  render: function Archive(args) {
    const [archived, setArchived] = useState(false)
    return (
      <Frame
        title="Dialogs"
        use="Ask for a decision before interrupting work. State the consequence and place the safe choice first."
        keys="Open the dialog with Enter. Cancel receives focus. Tab moves between actions, Escape dismisses, and focus returns to the opener. Actions stack on small screens."
        code={
          '<Dialog trigger="Open dialog" title="Archive this draft?"\n  confirm="Confirm" onConfirm={archive}>\n  You can restore the draft later.\n</Dialog>'
        }
      >
        <Dialog {...args} onConfirm={() => setArchived(true)} />
        <span role="status">{archived && 'Draft archived.'}</span>
      </Frame>
    )
  },
}

export const Delete: Story = {
  args: {
    trigger: 'Delete draft',
    title: 'Permanently delete this draft?',
    children: 'You cannot restore the draft after deleting it.',
    confirm: 'Delete permanently',
    destructive: true,
  },
  render: function DeleteDraft(args) {
    const [deleted, setDeleted] = useState(false)
    return (
      <Frame
        title="Destructive action"
        use="Keep the opener neutral. Use red for the irreversible action and name its consequence."
        keys="Cancel receives initial focus. Escape returns to the opener."
        code={
          '<Dialog destructive trigger="Delete draft" title="Permanently delete this draft?" confirm="Delete permanently" onConfirm={remove}>You cannot restore this draft.</Dialog>'
        }
      >
        <Dialog {...args} onConfirm={() => setDeleted(true)} />
        <span role="status">{deleted && 'Sample draft deleted.'}</span>
      </Frame>
    )
  },
}

export const Keyboard: Story = {
  ...Example,
  parameters: { controls: { disable: true } },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Open dialog' })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Confirm' })).toHaveFocus()
    await userEvent.tab({ shift: true })
    await userEvent.keyboard('{Enter}')
    await expect(canvas.queryByRole('dialog')).toBeNull()
    await expect(trigger).toHaveFocus()
  },
}
