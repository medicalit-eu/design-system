import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flow } from '../Flow'
import press from '../../generated/press.json'
import { Example } from './Example'

const meta = {
  title: 'Patterns/Flow',
  component: Flow,
  args: { logo: '../' + press.logos.find((mark) => mark.id === 'white-on-dark')!.svg, menu: 'side' },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Flow>

export default meta
type Story = StoryObj<typeof meta>

const keys =
  'Choose several people, projects and customers and check that nothing else moves. Add a task at the end of a column with Enter. Escape closes a list, a sheet or the form and returns to where you were.'

export const SideMenu: Story = {
  name: 'Side menu',
  render: (args) => (
    <Example
      title="Flow with a side menu"
      use="Use the side menu for many areas and long lists. The red holds only the mark."
      keys={keys}
      code={'<Flow logo={whiteLogo} menu="side" />'}
    >
      <Flow {...args} />
    </Example>
  ),
}

export const TopMenu: Story = {
  name: 'Top menu',
  args: { menu: 'top' },
  render: (args) => (
    <Example
      title="Flow with a top menu"
      use="Use the top menu for a few areas and a wide working surface. The work area is the same in both."
      keys={keys}
      code={'<Flow logo={whiteLogo} menu="top" />'}
    >
      <Flow {...args} />
    </Example>
  ),
}
