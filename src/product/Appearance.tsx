import { useId, useRef, useState } from 'react'
import {
  Check,
  Clock3,
  ClipboardList,
  Eye,
  FileText,
  LayoutGrid,
  List,
  Plus,
  Trash2,
  TriangleAlert,
  Undo2,
} from 'lucide-react'
import { AppearanceSwitches, useAppearance } from './AppearanceSwitches'
import { Badge, Button, Input, Search } from './controls'
import { DeferredNotices } from './deferred/DeferredNotices'
import { useDeferred } from './deferred/useDeferred'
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
  const appearance = useAppearance()
  const [view, setView] = useState<'cards' | 'list' | 'handover'>('cards')
  const handover = view === 'handover'
  const [query, setQuery] = useState('')
  const [items, setItems] = useState(examples)
  const deferred = useDeferred()
  const nextId = useRef(Math.max(...examples.map((item) => item.id)) + 1)
  const dialog = useRef<HTMLDialogElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const matches = items.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()))
  const remove = ({ id, title }: Sample) =>
    deferred.defer({
      key: String(id),
      message: `${title} will be deleted.`,
      perform: () => {
        setItems((all) => all.filter((item) => item.id !== id))
        // The button that had the focus is gone.
        if (document.activeElement === document.body) search.current?.focus()
      },
    })

  return (
    <div className="ng-appearance" {...appearance.attributes}>
      <div className="ng-identity">
        <img src={logo} alt="NG-SOS" width="100" />
        <AppearanceSwitches {...appearance} ready={ready} />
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
            <Search
              label="Find a draft"
              placeholder="Title"
              ref={search}
              disabled={!ready}
              value={query}
              onChange={setQuery}
            />
            <Button disabled={!ready} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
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
            const key = String(item.id)
            const isWaiting = deferred.isWaiting(key)
            const action = `${isWaiting ? 'Undo: ' : ''}Delete ${item.title}`
            return (
              <li key={key} {...deferred.attributesOf(key)}>
                <span className="ng-id">DOC-{item.id}</span>
                <button
                  type="button"
                  className="ng-remove"
                  disabled={!ready}
                  aria-label={action}
                  title={action}
                  onClick={() => (isWaiting ? deferred.undo(key) : remove(item))}
                >
                  {isWaiting ? <Undo2 aria-hidden="true" /> : <Trash2 aria-hidden="true" />}
                </button>
                <strong className="deferred-name">{item.title}</strong>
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
      <DeferredNotices {...deferred} />
      <dialog className="ng-dialog" ref={dialog} aria-labelledby={titleId}>
        <form
          method="dialog"
          onSubmit={(event) => {
            event.preventDefault()
            const title = String(new FormData(event.currentTarget).get('title')).trim()
            setItems([
              { id: nextId.current++, title, author: 'Jana', color: 'teal', state: 'draft' },
              ...items,
            ])
            setQuery('')
            event.currentTarget.reset()
            dialog.current?.close()
          }}
        >
          <h2 id={titleId}>New draft</h2>
          <Input required label="Draft name" name="title" pattern=".*\S.*" />
          <div className="ng-actions">
            <Button variant="secondary" onClick={() => dialog.current?.close()}>
              Cancel
            </Button>
            <Button type="submit">Create draft</Button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
