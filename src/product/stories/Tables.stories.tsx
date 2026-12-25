import type { Meta, StoryObj } from '@storybook/react-vite'
import { CircleAlert } from 'lucide-react'
import { Badge, Table } from '../controls'
import { Example as Frame } from './Example'

const headings = ['Document', 'Format', 'Status']
const meta = {
  title: 'Reference/Tables',
  component: Table,
  parameters: { controls: { include: ['caption', 'error', 'loading'] } },
  args: {
    caption: 'Sample files',
    columns: headings,
    rows: [
      { id: 'a', cells: ['Field guide', 'A4', <Badge>Draft</Badge>] },
      {
        id: 'b',
        cells: [
          'Team briefing',
          'Slides',
          <Badge tone="error">
            <CircleAlert aria-hidden="true" />
            Export failed
          </Badge>,
        ],
      },
    ],
  },
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

export const Example: Story = {
  render: (args) => (
    <Frame
      title="Tables"
      use="Compare files in a consistent column order. Give the table a caption and put the row label first."
      keys="Tab to the table and use the arrow keys to scroll horizontally if columns overflow. The page itself stays in place."
      code={
        '<Table caption="Sample files" columns={["Document", "Format"]}\n  rows={[{ id: "a", cells: ["Field guide", "A4"] }]} />'
      }
    >
      <Table {...args} />
    </Frame>
  ),
}

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Frame
      title="Table states"
      use="Preserve the headings while loading. Distinguish an empty result from a failed request and explain the next action."
      keys="Loading and empty messages use polite status text. Failure uses an alert. Rows never act like undisclosed buttons."
      code={
        '<Table caption="Search" columns={columns} rows={[]}\n  loading={pending} error={message} empty="Try a shorter search." />'
      }
    >
      <Table caption="Loading" columns={headings} rows={[]} loading />
      <Table caption="Empty results" columns={headings} rows={[]} empty="No matches. Try a shorter search." />
      <Table
        caption="Error"
        columns={headings}
        rows={[]}
        error="Files could not be loaded. Refresh to try again."
      />
    </Frame>
  ),
}
