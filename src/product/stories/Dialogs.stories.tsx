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
    title: 'Keep working without a connection?',
    children: 'New texts stay only on this device until the connection is back.',
    confirm: 'Confirm',
    onConfirm: () => {},
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Example: Story = {
  render: function Offline(args) {
    const [isOffline, setIsOffline] = useState(false)
    return (
      <Frame
        title="Dialogs"
        use="Ask only what people have to decide before they go on. Removing, deleting and archiving are deferred actions without a question. State the consequence and place the safe choice first."
        keys="Open the dialog with Enter. Cancel receives focus. Tab moves between actions, Escape dismisses, and focus returns to the opener. Actions stack on small screens."
        code={
          '<Dialog trigger="Open dialog" title="Keep working without a connection?"\n  confirm="Confirm" onConfirm={goOffline}>\n  New texts stay only on this device.\n</Dialog>'
        }
      >
        <Dialog {...args} onConfirm={() => setIsOffline(true)} />
        <span role="status">{isOffline && 'Working on this device.'}</span>
      </Frame>
    )
  },
}

export const Loss: Story = {
  args: {
    trigger: 'Sign out',
    title: 'Sign out without your note?',
    children: 'The note could not be saved. You cannot get it back after signing out.',
    confirm: 'Sign out and lose it',
    destructive: true,
  },
  render: function SignOut(args) {
    const [isOut, setIsOut] = useState(false)
    return (
      <Frame
        title="Loss that cannot wait"
        use="Ask only when people leave and their text cannot be saved. Everything else that takes something away is a deferred action. Keep the opener neutral. Use red for the loss and name it."
        keys="Cancel receives initial focus. Escape returns to the opener."
        code={
          '<Dialog destructive trigger="Sign out" title="Sign out without your note?" confirm="Sign out and lose it" onConfirm={signOut}>The note could not be saved.</Dialog>'
        }
      >
        <Dialog {...args} onConfirm={() => setIsOut(true)} />
        <span role="status">{isOut && 'Signed out of the sample.'}</span>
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
