import type { Meta, StoryObj } from '@storybook/react-vite'
import { workspaceStates } from '../../data/content.mjs'
import { Workspace } from '../Workspace'
import { Example } from './Example'

const meta = {
  title: 'Patterns/Workspace',
  component: Workspace,
  parameters: { controls: { disable: true } },
  render: ({ initial }) => {
    const [label, , note] = workspaceStates.find(([, id]) => id === initial)!
    return (
      <Example
        title={'Document library · ' + label}
        use={note}
        keys="Press Enter on a document to open it. Use Back to list or Escape to return. Switch the sample tenant header to compare themes."
        code={`import { Workspace } from './product/Workspace'\n\n<Workspace initial="${initial}" />`}
      >
        <Workspace initial={initial} />
      </Example>
    )
  },
} satisfies Meta<typeof Workspace>
export default meta
type Story = StoryObj<typeof meta>
export const List: Story = { args: { initial: 'list' } }
export const Detail: Story = { args: { initial: 'detail' } }
export const Loading: Story = { args: { initial: 'loading' } }
export const Empty: Story = { args: { initial: 'empty' } }
export const Error: Story = { args: { initial: 'error' } }
