import type { Meta, StoryObj } from '@storybook/react-vite'
import { portalStates } from '../../data/content.mjs'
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
        <p>{portalStates.find(([, id]) => id === args.initial)?.[2]}</p>
        {args.initial === 'archive' && (
          <p>
            On narrow screens, open the date range first. Enter “entrance” in Note and choose Filter. Press
            Enter on a result to open it directly. On desktop, select a pin to preview the caller, then choose
            Go to incident.
          </p>
        )}
        {args.initial === 'detail' && (
          <p>
            The record is read-only. Below 992 px, switch between Caller, Map, Video, Chat and More using the
            bottom tabs. Return to the archive and check the keyboard focus.
          </p>
        )}
        <details className="story-code">
          <summary>React example</summary>
          <pre>
            <code>{`import { Portal, sampleRecords } from './product/Portal'\n\n<Portal records={sampleRecords} initial="${args.initial}" />`}</code>
          </pre>
        </details>
        <footer>Fictional training data only. Product and accessibility review pending.</footer>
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
