import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Filter,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Save,
  Search,
  Video,
} from 'lucide-react'
import logo from '../generated/portal-logo.json'
import { useDemoReady } from './useDemoReady'
import { PortalMap } from './PortalMap'
import type { Exercise } from './PortalMap'
import './portal.css'

export const sampleRecords: Exercise[] = [
  { id: 'EX-1042', date: '2026-09-22', time: '10:42', place: 'North gate', channel: 'Video', x: 38, y: 13 },
  { id: 'EX-1041', date: '2026-09-22', time: '10:37', place: 'Workshop B', channel: 'Message', x: 70, y: 30 },
  { id: 'EX-1040', date: '2026-09-22', time: '10:25', place: 'West entrance', channel: 'Call', x: 12, y: 47 },
  { id: 'EX-1039', date: '2026-09-22', time: '10:12', place: 'Library', channel: 'Video', x: 54, y: 52 },
  { id: 'EX-1038', date: '2026-09-22', time: '09:56', place: 'Main hall', channel: 'Call', x: 39, y: 36 },
  { id: 'EX-1037', date: '2026-09-22', time: '09:48', place: 'South gate', channel: 'Message', x: 52, y: 86 },
  { id: 'EX-1036', date: '2026-09-22', time: '09:30', place: 'East court', channel: 'Video', x: 88, y: 55 },
  { id: 'EX-1035', date: '2026-09-22', time: '09:15', place: 'Cafeteria', channel: 'Call', x: 34, y: 59 },
  { id: 'EX-1034', date: '2026-09-21', time: '16:20', place: 'Workshop A', channel: 'Message', x: 77, y: 14 },
  { id: 'EX-1033', date: '2026-09-21', time: '16:01', place: 'Atrium', channel: 'Call', x: 62, y: 68 },
  { id: 'EX-1032', date: '2026-09-21', time: '15:42', place: 'Sports hall', channel: 'Video', x: 24, y: 77 },
  { id: 'EX-1031', date: '2026-09-21', time: '15:15', place: 'West park', channel: 'Video', x: 20, y: 21 },
]

type View = 'Exercise list' | 'Archive' | 'Checklists'
type Phase = 'ready' | 'loading' | 'error'
type Filters = { from: string; to: string; search: string; channel: string }
type PortalProps = {
  records?: Exercise[]
  initial?: 'archive' | 'detail' | 'empty' | 'loading' | 'error'
}

const views: View[] = ['Exercise list', 'Archive', 'Checklists']
const tasks = [
  'Review the exercise list',
  'Find one video exercise',
  'Open its training map',
  'Add a local note',
]
const channelIcons: Record<string, typeof Phone> = { Call: Phone, Video, Message: MessageSquare }
const day = (date: string) =>
  new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
  })

export function Portal({ records = sampleRecords, initial = 'archive' }: PortalProps) {
  const ready = useDemoReady()
  const titleId = useId()
  const keysId = useId()
  const dates = records.map((item) => item.date).sort()
  const defaults = { from: dates[0] ?? '', to: dates.at(-1) ?? '', search: '', channel: '' }
  const start = initial === 'empty' ? { ...defaults, search: 'Annex' } : defaults
  const [filters, setFilters] = useState<Filters>(start)
  const [applied, setApplied] = useState<Filters>(start)
  const [showFilters, setShowFilters] = useState(false)
  const [view, setView] = useState<View>('Archive')
  const [phase, setPhase] = useState<Phase>(initial === 'loading' || initial === 'error' ? initial : 'ready')
  const [selected, setSelected] = useState(records[0]?.id)
  const [active, setActive] = useState(initial === 'detail' ? records[0] : undefined)
  const [reversed, setReversed] = useState(false)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [checked, setChecked] = useState<string[]>([])
  const rowFocus = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const filterToggle = useRef<HTMLButtonElement>(null)
  const scrollArea = useRef<HTMLDivElement>(null)
  const savedScroll = useRef(0)
  const nextFocus = useRef<'back' | 'row' | 'return' | null>(null)
  // Move focus as soon as the selected row commits. Waiting for the next frame
  // lets a fast Enter key activate the previously focused record.
  useLayoutEffect(() => {
    const target = nextFocus.current
    nextFocus.current = null
    if (target === 'return' && scrollArea.current) scrollArea.current.scrollTop = savedScroll.current
    if (target === 'back') back.current?.focus()
    if (target === 'row' || target === 'return') rowFocus.current?.focus()
  })

  const matches = records.filter(
    (record) =>
      (view === 'Exercise list'
        ? record.date === defaults.to
        : (!applied.from || record.date >= applied.from) && (!applied.to || record.date <= applied.to)) &&
      (!applied.channel || record.channel === applied.channel) &&
      (record.place + ' ' + record.id).toLowerCase().includes(applied.search.trim().toLowerCase()),
  )
  matches.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time) * (reversed ? 1 : -1))
  const rows = phase === 'ready' ? matches : []
  const current = rows.find((item) => item.id === selected) ?? rows[0]

  function apply(values: Filters) {
    setFilters(values)
    setApplied(values)
    setPhase('ready')
    setSelected('')
    setShowFilters(false)
    if (showFilters) filterToggle.current?.focus()
  }

  function open(item: Exercise) {
    savedScroll.current = scrollArea.current?.scrollTop ?? 0
    nextFocus.current = 'back'
    setSelected(item.id)
    setActive(item)
  }

  function close() {
    nextFocus.current = 'return'
    setActive(undefined)
  }

  const workspace = view === 'Archive' ? 'archive' : 'exercise list'
  function dateSummary() {
    if (view === 'Exercise list') return 'Latest day'
    const { from, to } = applied
    if (from === defaults.from && to === defaults.to) return ''
    if (from && from === to) return day(from)
    return [from && 'From ' + day(from), to && 'To ' + day(to)].filter(Boolean).join(' · ')
  }

  return (
    <section
      className="ng-portal"
      data-ready={ready}
      aria-label="Training workspace"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && active && !event.defaultPrevented) close()
      }}
    >
      <div className="portal-head">
        {logo.src ? <img src={logo.src} width="136" height="35" alt="NG-SOS" /> : <strong>NG-SOS</strong>}
        <div className="portal-nav" role="group" aria-label="Workspace views">
          {views.map((name) => (
            <button
              disabled={!ready}
              key={name}
              type="button"
              aria-pressed={name === view}
              onClick={() => {
                setActive(undefined)
                setView(name)
                apply(defaults)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <span className="portal-sample">Training · Sample data</span>
      </div>
      {view === 'Checklists' ? (
        <div className="portal-checks">
          <div className="portal-section">
            <ClipboardList />
            Practice checklist
          </div>
          <div role="status">
            {checked.length} of {tasks.length} complete
          </div>
          {tasks.map((task) => (
            <label key={task}>
              <input
                disabled={!ready}
                type="checkbox"
                checked={checked.includes(task)}
                onChange={(event) =>
                  setChecked(
                    event.target.checked ? [...checked, task] : checked.filter((value) => value !== task),
                  )
                }
              />
              {task}
            </label>
          ))}
          <button type="button" disabled={!checked.length} onClick={() => setChecked([])}>
            <RotateCcw /> Reset checklist
          </button>
        </div>
      ) : active ? (
        <>
          <div className="portal-subhead">
            <button disabled={!ready} type="button" ref={back} onClick={close}>
              <ArrowLeft /> Back to {workspace}
            </button>
            <strong>{active.id}</strong>
            <span>
              {day(active.date)} · {active.time}
            </span>
          </div>
          <ExerciseDetail
            item={active}
            saved={notes[active.id] ?? ''}
            onSave={(text) => setNotes({ ...notes, [active.id]: text })}
          />
        </>
      ) : (
        <>
          <button
            disabled={!ready}
            className="portal-toggle"
            type="button"
            ref={filterToggle}
            aria-expanded={showFilters}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter /> Filters
            <span>
              {[dateSummary(), applied.search, applied.channel].filter(Boolean).join(' · ') ||
                'All exercises'}
            </span>
            <ChevronDown />
          </button>
          <form
            className="portal-filters"
            data-open={showFilters}
            aria-label="Exercise filters"
            onSubmit={(event) => {
              event.preventDefault()
              apply(filters)
            }}
          >
            {view === 'Archive' && (
              <>
                <label>
                  From
                  <input
                    disabled={!ready}
                    type="date"
                    max={filters.to}
                    value={filters.from}
                    onChange={(event) => setFilters({ ...filters, from: event.target.value })}
                  />
                </label>
                <label>
                  To
                  <input
                    disabled={!ready}
                    type="date"
                    min={filters.from}
                    value={filters.to}
                    onChange={(event) => setFilters({ ...filters, to: event.target.value })}
                  />
                </label>
              </>
            )}
            <label className="portal-keywords">
              Exercise or location
              <input
                disabled={!ready}
                type="search"
                value={filters.search}
                placeholder="Search exercises"
                onChange={(event) => setFilters({ ...filters, search: event.target.value })}
              />
            </label>
            <label>
              Channel
              <select
                disabled={!ready}
                value={filters.channel}
                onChange={(event) => setFilters({ ...filters, channel: event.target.value })}
              >
                <option value="">All channels</option>
                {[...new Set(records.map((item) => item.channel))].sort().map((channel) => (
                  <option key={channel}>{channel}</option>
                ))}
              </select>
            </label>
            <div className="portal-tools">
              <button type="submit" className="portal-submit" disabled={!ready || phase === 'loading'}>
                <Search />
                Filter
              </button>
              <button disabled={!ready} type="button" onClick={() => apply(defaults)}>
                <RotateCcw />
                Reset
              </button>
            </div>
          </form>
          <div className="portal-split">
            <section className="portal-list" aria-labelledby={titleId}>
              <div className="portal-section">
                <strong id={titleId}>{view === 'Archive' ? 'Exercise archive' : 'Latest exercises'}</strong>
                <span role="status">
                  {phase === 'ready'
                    ? `${rows.length} total · ${rows.filter((item) => item.channel === 'Video').length} with video`
                    : ''}
                </span>
              </div>
              <div
                ref={scrollArea}
                className="portal-scroll"
                role="region"
                aria-label="Exercise results"
                tabIndex={0}
              >
                <table aria-label="Exercises">
                  <thead>
                    <tr>
                      <th scope="col" aria-sort={reversed ? 'ascending' : 'descending'}>
                        <button disabled={!ready} type="button" onClick={() => setReversed(!reversed)}>
                          Time {reversed ? <ArrowUp /> : <ArrowDown />}
                        </button>
                      </th>
                      <th scope="col">Exercise</th>
                      <th scope="col">Location</th>
                      <th scope="col" className="portal-channel">
                        Channel
                      </th>
                      <th scope="col">
                        <span className="portal-hidden">Details</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => {
                      const Icon = channelIcons[row.channel] ?? MessageSquare
                      const focused = current?.id === row.id
                      return (
                        <tr key={row.id} data-current={focused} onClick={() => open(row)}>
                          <td>
                            <span>{day(row.date)}</span> {row.time}
                          </td>
                          <th scope="row">
                            <button
                              disabled={!ready}
                              type="button"
                              ref={focused ? rowFocus : undefined}
                              tabIndex={focused ? 0 : -1}
                              aria-label={`Open ${row.id}`}
                              aria-describedby={keysId}
                              aria-current={focused || undefined}
                              onFocus={() => setSelected(row.id)}
                              onKeyDown={(event) => {
                                const target = (
                                  {
                                    ArrowUp: index - 1,
                                    ArrowDown: index + 1,
                                    Home: 0,
                                    End: rows.length - 1,
                                  } as Record<string, number>
                                )[event.key]
                                if (target === undefined) return
                                event.preventDefault()
                                if (rows[target] && target !== index) {
                                  nextFocus.current = 'row'
                                  setSelected(rows[target].id)
                                }
                              }}
                            >
                              {row.id}
                            </button>
                            <span className="portal-mobile-channel">{row.channel}</span>
                          </th>
                          <td>{row.place}</td>
                          <td className="portal-channel">
                            <Icon />
                            {row.channel}
                          </td>
                          <td>
                            <ChevronRight />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {!rows.length && (
                  <div className="portal-notice">
                    {phase === 'loading' ? (
                      <>
                        <span role="status">Loading sample exercises…</span>
                        <button disabled={!ready} type="button" onClick={() => apply(defaults)}>
                          Finish loading
                        </button>
                      </>
                    ) : phase === 'error' ? (
                      <>
                        <span role="alert">Could not load the sample archive.</span>
                        <button disabled={!ready} type="button" onClick={() => apply(applied)}>
                          Retry
                        </button>
                      </>
                    ) : (
                      <>
                        <span role="status">No exercises match these filters.</span>
                        <button disabled={!ready} type="button" onClick={() => apply(defaults)}>
                          Clear filters
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
              {rows.length > 0 && (
                <div className="portal-hint" id={keysId}>
                  ↑ ↓ Select · Enter Open · Esc Back
                </div>
              )}
            </section>
            <PortalMap ready={ready} items={rows} selected={current} onOpen={open} />
          </div>
        </>
      )}
    </section>
  )
}

function ExerciseDetail({
  item,
  saved,
  onSave,
}: {
  item: Exercise
  saved: string
  onSave: (text: string) => void
}) {
  const [panel, setPanel] = useState('Data')
  const [note, setNote] = useState(saved)
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const hintId = useId()

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!note.trim()) {
      setError(true)
      event.currentTarget.querySelector('textarea')?.focus()
      return
    }
    onSave(note.trim())
    setNote(note.trim())
    setSuccess(true)
  }
  return (
    <>
      <div className="portal-panels" role="group" aria-label="Exercise panels">
        {['Data', 'Map', 'Notes'].map((name) => (
          <button type="button" key={name} aria-pressed={panel === name} onClick={() => setPanel(name)}>
            {name}
          </button>
        ))}
      </div>
      <div className="portal-detail" data-panel={panel}>
        <div className="portal-data">
          <details open>
            <summary>Exercise data</summary>
            <dl>
              <dt>Exercise</dt>
              <dd>{item.id}</dd>
              <dt>Date</dt>
              <dd>
                {day(item.date)} {item.date.slice(0, 4)}
              </dd>
              <dt>Time</dt>
              <dd>{item.time}</dd>
              <dt>Channel</dt>
              <dd>{item.channel}</dd>
            </dl>
          </details>
          <details open>
            <summary>Location</summary>
            <div className="portal-place">
              <MapPin />
              <strong>{item.place}</strong>
            </div>
            <dl>
              <dt>Site</dt>
              <dd>Training campus</dd>
              <dt>Map pin</dt>
              <dd>{item.id.slice(-2)}</dd>
            </dl>
          </details>
        </div>
        <PortalMap items={[item]} selected={item} />
        <div className="portal-notes">
          <div className="portal-section">Activity</div>
          <div className="portal-event">
            <time>{item.time}</time> {item.channel} exercise created
          </div>
          {saved && (
            <div className="portal-saved">
              <strong>Session note</strong>
              <p>{saved}</p>
            </div>
          )}
          <form onSubmit={submit}>
            <label>
              Local note
              <textarea
                rows={4}
                maxLength={300}
                value={note}
                aria-describedby={hintId}
                aria-invalid={error}
                onChange={(event) => {
                  setNote(event.target.value)
                  setError(false)
                  setSuccess(false)
                }}
              />
            </label>
            <span id={hintId} role="status">
              {error
                ? 'Enter a note before saving.'
                : success
                  ? 'Saved for this session.'
                  : 'Use sample text only. Reload to clear.'}
            </span>
            <button type="submit" className="portal-submit">
              <Save />
              Save note
            </button>
          </form>
        </div>
      </div>
    </>
  )
}
