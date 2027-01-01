import type { Meta, StoryObj } from '@storybook/react-vite'
import { DeferredActions } from '../DeferredActions'
import { Example } from './Example'

const meta = {
  title: 'Patterns/Deferred actions',
  component: DeferredActions,
} satisfies Meta<typeof DeferredActions>

export default meta

export const RemoveAndUndo: StoryObj<typeof meta> = {
  name: 'Remove and undo',
  render: () => (
    <Example
      title="Deferred actions instead of a question"
      use="Remove an attachment. It is struck through and a notice counts the seconds down. Until then nothing has happened, so Undo leaves no trace."
      keys="The button of the row, Undo in the notice and Ctrl+Z take the action back. The check does it at once. The time stops while the pointer or the focus is at a notice. Old plan cannot be returned, so it gives ten seconds instead of six."
      code={'<DeferredActions />'}
    >
      <DeferredActions />
    </Example>
  ),
}
