import type { Meta, StoryObj } from '@storybook/react-vite'
import { Patterns } from '../Patterns'
import { Example as Frame } from './Example'

const meta = { title: 'Reference/Patterns', component: Patterns } satisfies Meta<typeof Patterns>
export default meta

export const Example: StoryObj<typeof meta> = {
  render: () => (
    <Frame
      title="Search and rename"
      use="Filter an example document library. Select Rename, edit the title, then save or cancel. All changes stay in this example until you reload."
      keys="Tab from search to the scrollable table and its row actions. Enter saves a new name. Focus returns to the selected row. At narrow widths only the table scrolls sideways."
      code={'<Patterns />'}
    >
      <Patterns />
    </Frame>
  ),
}
