import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge, Card } from '../controls'
import { Example as Frame } from './Example'

const meta = { title: 'Reference/Cards', component: Card } satisfies Meta<typeof Card>
export default meta

export const Example: StoryObj<typeof meta> = {
  args: { title: 'Team briefing', children: 'Five slides, including a cover and closing page.' },
  render: (args) => (
    <Frame
      title="Cards"
      use="Group details under a descriptive summary. Keep essential information outside collapsed sections."
      keys="Focus the summary and press Enter or Space to toggle it. A collapsed card hides its contents from the tab order. Stack cards vertically on small screens."
      code={
        '<Card title="Team briefing">Five slides</Card>\n<Card title="Field guide" expanded={false}>Two pages</Card>'
      }
    >
      <Card {...args}>
        <div className="ng-actions">
          <Badge>Draft</Badge>
          {args.children}
        </div>
      </Card>
      <Card title="Field guide" expanded={false}>
        Two pages for print review.
      </Card>
    </Frame>
  ),
}
