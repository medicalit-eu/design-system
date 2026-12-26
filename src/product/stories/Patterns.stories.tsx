import type { Meta, StoryObj } from '@storybook/react-vite'
import { Patterns } from '../Patterns'
import { Example as Frame } from './Example'

const meta = { title: 'Reference/Patterns', component: Patterns } satisfies Meta<typeof Patterns>
export default meta

export const Example: StoryObj<typeof meta> = {
  render: () => (
    <Frame
      title="Active filters, search and rename"
      use="Search for “briefing”. Remove Format · A4 to see the matching draft. Open Filters to select multiple owners. Close it and check that every choice stays visible."
      keys="Use Tab to reach each choice and Enter to remove it. Clear filters keeps the search term. Choose Rename and press Enter to save and return focus to the row. At narrow widths only the table scrolls sideways."
      code={'<Patterns />'}
    >
      <Patterns />
    </Frame>
  ),
}
