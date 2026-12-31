import { CalendarRange, FilePlus2, FileText, Menu, Plus, SquareKanban, Users } from 'lucide-react'
import { Button } from '../controls'
import { me } from './data'
import { Face, Sheet } from './parts'

export const areas = [
  { name: 'Board', icon: SquareKanban },
  { name: 'Workshops', icon: CalendarRange },
  { name: 'Documents', icon: FileText },
  { name: 'People', icon: Users },
] as const
export type Area = (typeof areas)[number]['name']
export type Creation = 'task' | 'document'
type Props = {
  area: Area
  onArea: (area: Area) => void
  onCreate: (what: Creation) => void
  ready: boolean
}

function Areas({ area, onArea, ready }: Omit<Props, 'onCreate'>) {
  return (
    <nav aria-label="Areas">
      {areas.map(({ name, icon: Icon }) => (
        <button
          key={name}
          type="button"
          aria-current={name === area ? 'page' : undefined}
          disabled={!ready}
          onClick={() => onArea(name)}
        >
          <Icon aria-hidden="true" />
          <span data-label={name}>{name}</span>
        </button>
      ))}
    </nav>
  )
}

function Create({ onCreate, ready }: Pick<Props, 'onCreate' | 'ready'>) {
  return (
    <div className="flow-create">
      <Button disabled={!ready} onClick={() => onCreate('task')}>
        <Plus aria-hidden="true" />
        New task
      </Button>
      <Button variant="secondary" disabled={!ready} onClick={() => onCreate('document')}>
        <FilePlus2 aria-hidden="true" />
        New document
      </Button>
    </div>
  )
}

const SignedIn = () => (
  <div className="flow-me">
    <Face name={me} />
    <span>{me}</span>
  </div>
)

/** The two approved menus. On a phone both become one bar with the mark and two actions. */
export function Shell({ menu, logo, ...props }: Props & { menu: 'side' | 'top'; logo: string }) {
  const { onCreate, onArea, ready } = props
  return (
    <header className="flow-menu">
      <div className="flow-mark">
        <img src={logo} alt="NG-SOS" width="104" height="27" />
      </div>
      {menu === 'side' ? (
        <>
          <Create {...props} />
          <Areas {...props} />
        </>
      ) : (
        <>
          <Areas {...props} />
          <Button
            variant="secondary"
            className="flow-create"
            disabled={!ready}
            onClick={() => onCreate('task')}
          >
            <Plus aria-hidden="true" />
            New task
          </Button>
        </>
      )}
      <SignedIn />
      <button
        type="button"
        className="flow-icon flow-narrow"
        aria-label="New task"
        disabled={!ready}
        onClick={() => onCreate('task')}
      >
        <Plus aria-hidden="true" />
      </button>
      <Sheet
        title="Menu"
        className="flow-icon flow-narrow"
        aria-label="Menu"
        disabled={!ready}
        opener={<Menu aria-hidden="true" />}
      >
        {(close) => (
          <>
            <Areas
              {...props}
              onArea={(area) => {
                close()
                onArea(area)
              }}
            />
            <Create
              ready={ready}
              onCreate={(what) => {
                close()
                onCreate(what)
              }}
            />
            <SignedIn />
          </>
        )}
      </Sheet>
    </header>
  )
}
