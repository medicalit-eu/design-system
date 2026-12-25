import { useId, useLayoutEffect, useRef, useState } from 'react'
import {
  Check,
  Clock3,
  ClipboardList,
  Eye,
  FileText,
  LayoutGrid,
  List,
  Moon,
  Plus,
  Search,
  Sun,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { Badge, Button, Input } from './controls'
import { ShiftHandover } from './ShiftHandover'
import { useDemoReady } from './useDemoReady'
import './controls.css'
import './appearance.css'

const states = {
  review: { tone: 'info', label: 'In review', icon: Eye },
  soon: { tone: 'warning', label: 'Due today', icon: Clock3 },
  ready: { tone: 'success', label: 'Approved', icon: Check },
  overdue: { tone: 'error', label: 'Overdue', icon: TriangleAlert },
  draft: { tone: 'neutral', label: 'Draft', icon: FileText },
} as const

type Sample = { id: number; title: string; author: string; color: string; state: keyof typeof states }
const examples: Sample[] = [
  { id: 24, title: 'Field guide for new dispatchers', author: 'Jana', color: 'teal', state: 'review' },
  { id: 25, title: 'Workshop programme', author: 'Marek', color: 'amber', state: 'soon' },
  { id: 26, title: 'Team briefing for June', author: 'Filip', color: 'violet', state: 'ready' },
  { id: 27, title: 'Update the shift manual', author: 'Jana', color: 'teal', state: 'overdue' },
]

export function Appearance({ logo }: { logo: string }) {
  const ready = useDemoReady()
  const [dark, setDark] = useState(false)
  const [compact, setCompact] = useState(true)
  const [view, setView] = useState<'cards' | 'list' | 'handover'>('cards')
  const handover = view === 'handover'
  const [query, setQuery] = useState('')
  const [items, setItems] = useState(examples)
  const [remove, setRemove] = useState<Sample | null>()
  const nextId = useRef(Math.max(...examples.map((item) => item.id)) + 1)
  const dialog = useRef<HTMLDialogElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const matches = items.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()))

  // Mount the correct controls before the browser chooses the first focus target.
  useLayoutEffect(() => {
    if (remove !== undefined) dialog.current?.showModal()
  }, [remove])

  return (
    <div
      className="ng-appearance"
      data-ng-density={compact ? 'compact' : 'regular'}
      data-ng-theme={dark ? 'dark' : 'light'}
    >
      <div className="ng-identity">
        <img src={logo} alt="NG-SOS" width="100" />
        <button
          className="ng-density"
          type="button"
          role="switch"
          aria-checked={compact}
          disabled={!ready}
          onClick={() => setCompact(!compact)}
        >
          <span aria-hidden="true" />
          Compact view
        </button>
        <button type="button" disabled={!ready} onClick={() => setDark(!dark)}>
          {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          {dark ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
      <div className="ng-tools">
        <div className="ng-segments" role="group" aria-label="Sample view">
          <button
            type="button"
            aria-pressed={view === 'cards'}
            disabled={!ready}
            onClick={() => setView('cards')}
          >
            <LayoutGrid aria-hidden="true" /> Cards
          </button>
          <button
            type="button"
            aria-pressed={view === 'list'}
            disabled={!ready}
            onClick={() => setView('list')}
          >
            <List aria-hidden="true" /> List
          </button>
          <button type="button" aria-pressed={handover} disabled={!ready} onClick={() => setView('handover')}>
            <ClipboardList aria-hidden="true" /> Shift handover
          </button>
        </div>
        {!handover && (
          <>
            <label className="ng-field">
              <Search aria-hidden="true" />
              <input
                type="search"
                ref={search}
                disabled={!ready}
                aria-label="Find a draft"
                placeholder="Find a draft"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <Button disabled={!ready} aria-haspopup="dialog" onClick={() => setRemove(null)}>
              <Plus aria-hidden="true" />
              New draft
            </Button>
          </>
        )}
      </div>
      <div hidden={!handover}>
        <ShiftHandover />
      </div>
      {!handover && (
        <ul className={view === 'list' ? 'ng-rows' : 'ng-tiles'} aria-label="Example documents">
          {matches.map((item) => {
            const { icon: Icon, tone, label } = states[item.state]
            return (
              <li key={item.id}>
                <span className="ng-id">DOC-{item.id}</span>
                <button
                  type="button"
                  className="ng-remove"
                  disabled={!ready}
                  aria-label={'Delete ' + item.title}
                  aria-haspopup="dialog"
                  onClick={() => setRemove(item)}
                >
                  <Trash2 aria-hidden="true" />
                </button>
                <strong>{item.title}</strong>
                <div className="ng-byline">
                  <span className="ng-person">
                    <span aria-hidden="true" data-color={item.color}>
                      {item.author[0]}
                    </span>
                    {item.author}
                  </span>
                  <Badge tone={tone}>
                    <Icon aria-hidden="true" />
                    {label}
                  </Badge>
                </div>
              </li>
            )
          })}
          {!matches.length && (
            <li className="ng-no-match">
              <span role="status">{items.length ? 'No matching drafts.' : 'No drafts yet.'}</span>
            </li>
          )}
        </ul>
      )}
      <dialog
        className="ng-dialog"
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setRemove(undefined)}
      >
        <form
          method="dialog"
          onSubmit={(event) => {
            event.preventDefault()
            if (remove) {
              setItems(items.filter((item) => item.id !== remove.id))
            } else {
              const title = String(new FormData(event.currentTarget).get('title')).trim()
              setItems([
                { id: nextId.current++, title, author: 'Jana', color: 'teal', state: 'draft' },
                ...items,
              ])
              setQuery('')
              event.currentTarget.reset()
            }
            dialog.current?.close()
            if (remove) search.current?.focus()
          }}
        >
          <h2 id={titleId}>{remove ? 'Delete draft?' : 'New draft'}</h2>
          {remove ? (
            <>“{remove.title}” will be removed from this example. Reload to restore the sample.</>
          ) : (
            <Input required label="Draft name" name="title" pattern=".*\S.*" />
          )}
          <div className="ng-actions">
            <Button variant="secondary" onClick={() => dialog.current?.close()}>
              Cancel
            </Button>
            <Button type="submit" variant={remove ? 'danger' : 'primary'}>
              {remove ? 'Delete draft' : 'Create draft'}
            </Button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
