import type { Meta, StoryObj } from '@storybook/react-vite'
import { Appearance } from '../Appearance'
import press from '../../generated/press.json'
import { Example } from './Example'

const meta = {
  title: 'Patterns/Appearance',
  component: Appearance,
  args: { logo: '../' + press.logos.find((mark) => mark.id === 'white-on-dark')!.svg },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Appearance>

export default meta
export const App: StoryObj<typeof meta> = {
  render: (args) => (
    <Example
      title="Application appearance"
      use="Compact is the default. Compare both densities in light and dark. Only destructive actions use red buttons."
      keys="Use Space to switch density. Try saving a shift handover with missing checks. Compare creating a draft with deleting it. Escape dismisses the dialog."
      code={'<Appearance logo={whiteLogo} />'}
    >
      <Appearance {...args} />
    </Example>
  ),
}
