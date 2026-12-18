import type { Meta, StoryObj } from '@storybook/react-vite'
import { Portal } from '../Portal'

const meta = {
  title: 'Portal/Workspace',
  component: Portal,
  parameters: { controls: { disable: true } },
  render: (args) => (
    <main className="story-layout portal-story">
      <Portal {...args} />
      <div className="portal-guide">
        <h1>Portal workspace · Proposed</h1>
        <p>
          These are fictional exercises. Filter by date, channel or location. Select a row with ↑ or ↓ and
          open it with Enter. Escape returns to the list. At narrow widths open Filters or switch between
          Data, Map and Notes.
        </p>
        <details className="story-code">
          <summary>React example</summary>
          <pre>
            <code>{`import { Portal, sampleRecords } from './product/Portal'\n\n<Portal records={sampleRecords} initial="${args.initial}" />`}</code>
          </pre>
        </details>
        <footer>
          All notes and checklist changes reset on reload. Product and accessibility review pending.
        </footer>
      </div>
    </main>
  ),
} satisfies Meta<typeof Portal>
export default meta
type Story = StoryObj<typeof meta>
export const Archive: Story = { args: { initial: 'archive' } }
export const Detail: Story = { args: { initial: 'detail' } }
export const Loading: Story = { args: { initial: 'loading' } }
export const Empty: Story = { args: { initial: 'empty' } }
export const Error: Story = { args: { initial: 'error' } }
