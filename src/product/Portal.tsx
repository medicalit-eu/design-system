import { useLayoutEffect, useRef, useState } from 'react'
import {
  CircleAlert,
  Hourglass,
  SearchX,
  ChevronDown,
  ChevronRight,
  Clock,
  CirclePlus,
  Funnel,
  LocateFixed,
  Menu,
  PhoneCall,
  UserRound,
  X,
} from 'lucide-react'
import logo from '../generated/portal-logo.json'
import { useDemoReady } from './useDemoReady'
import { PortalMap, type Exercise } from './PortalMap'
import { PortalDetail } from './PortalDetail'
import { age } from './portalTime'
import '../generated/tenant.css'
import './portal.css'
import './portal-map.css'
import './portal-detail.css'

export const sampleRecords: Exercise[] = [
  {
    id: 'EX-1042',
    date: '2026-09-22',
    time: '10:42',
    place: 'North gate',
    channel: 'Video',
    x: 38,
    y: 13,
    note: 'Gate visible on video.',
  },
  {
    id: 'EX-1041',
    date: '2026-09-22',
    time: '10:37',
    place: 'Workshop B',
    channel: 'Message',
    x: 70,
    y: 30,
    note: 'Caller confirmed the east entrance by message.',
  },
  {
    id: 'EX-1040',
    date: '2026-09-22',
    time: '10:25',
    place: 'West entrance',
    channel: 'Call',
    x: 12,
    y: 47,
    note: 'Meeting at west entrance.',
  },
  {
    id: 'EX-1039',
    date: '2026-09-22',
    time: '10:12',
    place: 'Library',
    channel: 'Video',
    x: 54,
    y: 52,
    note: 'Library steps.',
  },
  {
    id: 'EX-1038',
    date: '2026-09-22',
    time: '09:56',
    place: 'Main hall',
    channel: 'Call',
    x: 39,
    y: 36,
    note: 'Main hall, ground floor.',
  },
  {
    id: 'EX-1037',
    date: '2026-09-22',
    time: '09:48',
    place: 'South gate',
    channel: 'Message',
    x: 52,
    y: 86,
    note: 'South gate confirmed.',
  },
  {
    id: 'EX-1036',
    date: '2026-09-22',
    time: '09:30',
    place: 'East court',
    channel: 'Video',
    x: 88,
    y: 55,
    note: 'Beside the courts.',
  },
  {
    id: 'EX-1035',
    date: '2026-09-22',
    time: '09:15',
    place: 'Cafeteria',
    channel: 'Call',
    x: 34,
    y: 59,
    note: 'Next to the stairs.',
  },
  {
    id: 'EX-1034',
    date: '2026-09-21',
    time: '16:20',
    place: 'Workshop A',
    channel: 'Message',
    x: 77,
    y: 14,
    name: 'Alex Taylor',
    note: 'Workshop A, loading bay.',
  },
  {
    id: 'EX-1033',
    date: '2026-09-21',
    time: '16:01',
    place: 'Atrium',
    channel: 'Call',
    x: 62,
    y: 68,
    note: 'Opposite reception.',
  },
  {
    id: 'EX-1032',
    date: '2026-09-21',
    time: '15:42',
    place: 'Sports hall',
    channel: 'Video',
    x: 24,
    y: 77,
    note: 'Main doors.',
  },
  {
    id: 'EX-1031',
    date: '2026-09-21',
    time: '15:15',
    place: 'West park',
    channel: 'Video',
    x: 20,
    y: 21,
    note: 'West park by the river.',
  },
].map((item) => ({
  ...item,
  name: item.name ?? '',
  phone: '+1 202 555 01' + item.id.slice(-2),
  hasVideo: item.channel === 'Video',
}))

const views = { list: 'List of Incidents', archive: 'Incident Archive', checks: 'Checklists' } as const
type View = keyof typeof views
type Filters = { from: string; to: string; phone: string; name: string; note: string }
type PortalProps = {
  records?: Exercise[]
  initial?: 'archive' | 'detail' | 'empty' | 'loading' | 'error'
}
const tasks = [
  'Review the incident list',
  'Find a call by phone number',
  'Inspect a pin on the map',
  'Read the closed incident history',
]
const digits = (value: string) => value.replace(/\D/g, '')
const contains = (value: string, query: string) => value.toLowerCase().includes(query.trim().toLowerCase())
const day = (date: string) => new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC' })
const clock = (timestamp: string) =>
  new Date(timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })

// Local downloads can only change the fragment. Keep filters and caller information out of all URLs.
function route(view: View, id?: string) {
  const local = typeof window !== 'undefined' && location.protocol === 'file:'
  const params = new URLSearchParams(typeof window === 'undefined' || local ? '' : location.search)
  params.delete('view')
  params.delete('incident')
  if (view !== 'archive') params.set('view', view)
  if (id) params.set('incident', id)
  return (local ? '#' : '?') + params.toString()
}

function IncidentList({ onArchive }: { onArchive: () => void }) {
  const [incoming, setIncoming] = useState(false)
  return (
    <div className="portal-inbox">
      <div className="portal-inbox-content">
        <div role="group" aria-label="Incident lists" className="portal-inbox-views">
          <button type="button" aria-pressed={!incoming} onClick={() => setIncoming(false)}>
            Incidents <strong>0</strong>
            <strong>0</strong>
          </button>
          <button type="button" aria-pressed={incoming} onClick={() => setIncoming(true)}>
            Incoming calls <strong>0</strong>
          </button>
        </div>
        {incoming ? (
          <div className="portal-inbox-block">
            <strong>Incoming calls</strong>
            <p>There are currently no incoming calls.</p>
          </div>
        ) : (
          <>
            <div className="portal-inbox-block portal-open">
              <strong>Open incidents</strong>
              <p>There are currently no open incidents.</p>
            </div>
            <div className="portal-inbox-block">
              <strong>Recent incidents</strong>
              <p>There are no recent incidents in this exercise.</p>
              <button type="button" onClick={onArchive}>
                Go to the incident archive
              </button>
            </div>
          </>
        )}
      </div>
      <div className="portal-create">
        <button type="button" className="portal-action" disabled title="Unavailable in training">
          <CirclePlus size={22} /> New incident
        </button>
      </div>
    </div>
  )
}

export function Portal({ records = sampleRecords, initial = 'archive' }: PortalProps) {
  const ready = useDemoReady()
  const dates = records.map((r) => r.date).sort()
  const defaults = { from: dates[0] ?? '', to: dates.at(-1) ?? '', phone: '', name: '', note: '' }
  const start = initial === 'empty' ? { ...defaults, note: 'Annex' } : defaults
  const [values, setValues] = useState<Filters>(start)
  const [applied, setApplied] = useState<Filters>(start)
  const [phase, setPhase] = useState(initial === 'loading' || initial === 'error' ? initial : 'ready')
  const [view, setView] = useState<View>('archive')
  const [active, setActive] = useState<Exercise | undefined>(
    initial === 'detail' ? (records[1] ?? records[0]) : undefined,
  )
  const [returnPin, setReturnPin] = useState<string>()
  const [checked, setChecked] = useState<string[]>([])
  const root = useRef<HTMLElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const filterDialog = useRef<HTMLDialogElement>(null)
  const mobileNav = useRef<HTMLDialogElement>(null)
  const origin = useRef<{ id: string; pin: boolean } | undefined>(undefined)
  const focus = useRef<'back' | 'item' | null>(null)
  const incidentHref = (item: Exercise) => route(view, item.id)
  const matches = records
    .filter(
      (item) =>
        (!applied.from || item.date >= applied.from) &&
        (!applied.to || item.date <= applied.to) &&
        (!applied.phone.trim() ||
          (!!digits(applied.phone) && digits(item.phone).includes(digits(applied.phone)))) &&
        contains(item.name, applied.name) &&
        contains(item.note, applied.note),
    )
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
  const rows = phase === 'ready' ? matches : []

  function restore() {
    focus.current = 'item'
    setReturnPin(origin.current?.pin ? origin.current.id : undefined)
    setActive(undefined)
  }
  useLayoutEffect(() => {
    function readRoute() {
      const params = new URLSearchParams(
        location.protocol === 'file:' ? location.hash.slice(1) : location.search,
      )
      const subpage = params.get('view')
      setView(subpage === 'list' || subpage === 'checks' ? subpage : 'archive')
      const target = records.find((item) => item.id === params.get('incident'))
      if (target) {
        focus.current = 'back'
        origin.current ??= { id: target.id, pin: false }
        setReturnPin(undefined)
        setActive(target)
      } else if (origin.current) restore()
    }
    readRoute()
    window.addEventListener('popstate', readRoute)
    return () => window.removeEventListener('popstate', readRoute)
  }, [records])

  useLayoutEffect(() => {
    if (!ready || !focus.current) return
    if (focus.current === 'back') root.current?.querySelector<HTMLElement>('.portal-back')?.focus()
    else if (!returnPin || !root.current?.querySelector('.portal-map-area')?.getClientRects().length) {
      const links = Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('.portal-record') ?? [])
      const item = links.find((el) => el.dataset.id === origin.current?.id)
      const target = item ?? list.current
      target?.focus()
    }
    focus.current = null
  })

  function open(item: Exercise, trigger: HTMLElement) {
    origin.current = { id: item.id, pin: !!trigger.closest('.portal-map') }
    focus.current = 'back'
    setReturnPin(undefined)
    history.pushState({ portalDetail: true }, '', incidentHref(item))
    setActive(item)
  }
  function close() {
    if (history.state?.portalDetail) history.back()
    else {
      history.replaceState(null, '', route(view))
      restore()
    }
  }
  function apply(next: Filters) {
    setReturnPin(undefined)
    setValues(next)
    setApplied(next)
    setPhase('ready')
    filterDialog.current?.close()
    if (list.current) list.current.scrollTop = 0
  }
  function navigate(next: View) {
    mobileNav.current?.close()
    if (next === view && active) {
      close()
      return
    }
    if (next === view) return
    history.replaceState(null, '', route(next))
    origin.current = undefined
    setReturnPin(undefined)
    setActive(undefined)
    setView(next)
    apply(defaults)
  }

  const nav = (Object.keys(views) as View[]).map((key) => (
    <button
      type="button"
      key={key}
      disabled={!ready}
      aria-current={key === view ? 'page' : undefined}
      onClick={() => navigate(key)}
    >
      {views[key]}
    </button>
  ))
  function filters() {
    return (
      <form
        className="portal-filters"
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault()
          if (ready) apply(values)
        }}
      >
        {(
          [
            ['from', 'Date from', 'date'],
            ['to', 'Date to', 'date'],
            ['phone', 'Phone no.', 'tel'],
            ['name', "Caller's name", 'text'],
            ['note', 'Note', 'text'],
          ] as const
        ).map(([field, label, type]) => (
          <label key={field}>
            {label}
            <input
              disabled={!ready}
              type={type}
              value={values[field]}
              min={field === 'to' ? values.from : undefined}
              max={field === 'from' ? values.to : undefined}
              onChange={(event) => setValues({ ...values, [field]: event.target.value })}
            />
          </label>
        ))}
        <button className="portal-action" disabled={!ready} type="submit">
          Filter
        </button>
      </form>
    )
  }

  return (
    <section
      className="ng-portal sample-tenant"
      data-ready={ready}
      aria-label="Training workspace"
      ref={root}
      onKeyDown={(event) => {
        if (
          event.key === 'Escape' &&
          active &&
          !event.defaultPrevented &&
          !root.current?.querySelector('dialog[open]')
        )
          close()
      }}
    >
      <div className="portal-head">
        <button type="button" className="portal-home" disabled={!ready} onClick={() => navigate('list')}>
          <img alt="" src={logo.src} width="48" height="48" />
          <strong>NG-SOS Portal</strong>
        </button>
        <div className="portal-nav" role="group" aria-label="Workspace views">
          {nav}
        </div>
        <span className="portal-sample">
          <UserRound size={18} />
          Training
        </span>
        <button
          type="button"
          disabled={!ready}
          className="portal-menu"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => mobileNav.current?.showModal()}
        >
          <Menu size={26} />
        </button>
        <dialog className="portal-navigation" ref={mobileNav} aria-label="Workspace views">
          <div>
            <strong>NG-SOS Portal · Training</strong>
            <button type="button" aria-label="Close menu" onClick={() => mobileNav.current?.close()}>
              <X />
            </button>
          </div>
          {nav}
        </dialog>
      </div>
      {view === 'list' && !active ? (
        <IncidentList onArchive={() => navigate('archive')} />
      ) : view === 'checks' ? (
        <div className="portal-checks">
          <strong>Practice checklist</strong>
          <div role="status">
            {checked.length} of {tasks.length} complete
          </div>
          {tasks.map((task) => (
            <label key={task}>
              <input
                type="checkbox"
                checked={checked.includes(task)}
                onChange={(e) =>
                  setChecked(
                    e.target.checked ? [...checked, task] : checked.filter((value) => value !== task),
                  )
                }
              />
              {task}
            </label>
          ))}
          <button
            type="button"
            className="portal-action"
            disabled={!checked.length}
            onClick={() => setChecked([])}
          >
            Reset checklist
          </button>
        </div>
      ) : (
        <>
          <div className="portal-archive" hidden={!!active}>
            <div className="portal-desktop-filters">{filters()}</div>
            <button
              type="button"
              className="portal-filter-toggle"
              aria-haspopup="dialog"
              disabled={!ready}
              onClick={() => filterDialog.current?.showModal()}
            >
              <Funnel size={17} />
              <span>
                Incidents{' '}
                {applied.from && (
                  <>
                    from <strong>{day(applied.from)}</strong>
                  </>
                )}{' '}
                {applied.to && (
                  <>
                    to <strong>{day(applied.to)}</strong>
                  </>
                )}
                {[applied.phone, applied.name, applied.note].filter(Boolean).map((text, index) => (
                  <span key={index}> · {text}</span>
                ))}
              </span>
              <ChevronDown size={18} />
            </button>
            <dialog
              ref={filterDialog}
              className="portal-filter-dialog"
              aria-label="Filter"
              onCancel={() => setValues(applied)}
            >
              <div>
                <strong>Filter</strong>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => {
                    setValues(applied)
                    filterDialog.current?.close()
                  }}
                >
                  <X />
                </button>
              </div>
              {filters()}
            </dialog>
            <div
              role="region"
              aria-label="Incident results"
              className="portal-list"
              tabIndex={ready ? -1 : 0}
              ref={list}
            >
              <div className="portal-counts" aria-live="polite" aria-atomic="true">
                <span>
                  Total <strong>{rows.length}</strong>
                </span>
                <span>
                  With video <strong>{rows.filter((item) => item.hasVideo).length}</strong>
                </span>
              </div>
              {rows.length ? (
                <ul>
                  {rows.map((item) => {
                    const timestamp = item.date + 'T' + item.time + ':00Z'
                    return (
                      <li key={item.id}>
                        <a
                          className="portal-record"
                          data-id={item.id}
                          href={ready ? incidentHref(item) : undefined}
                          onClick={(event) => {
                            if (
                              !ready ||
                              event.defaultPrevented ||
                              event.button !== 0 ||
                              event.altKey ||
                              event.metaKey ||
                              event.ctrlKey ||
                              event.shiftKey
                            )
                              return
                            event.preventDefault()
                            open(item, event.currentTarget)
                          }}
                          onKeyDown={(event) => {
                            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
                            event.preventDefault()
                            const entry = event.currentTarget.parentElement
                            const sibling =
                              event.key === 'ArrowDown'
                                ? entry?.nextElementSibling
                                : entry?.previousElementSibling
                            sibling?.querySelector('a')?.focus()
                          }}
                        >
                          <strong>
                            <PhoneCall />
                            {item.name || item.phone}
                          </strong>
                          <span>
                            <Clock />
                            <time dateTime={timestamp} title={day(item.date)}>
                              {clock(timestamp)}, {age(Date.parse(timestamp))}
                            </time>
                          </span>
                          <span>
                            <LocateFixed />
                            {item.place}, Campus
                          </span>
                          <ChevronRight className="portal-next" />
                        </a>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <div className="portal-recovery" data-state={phase}>
                  {phase === 'loading' ? (
                    <Hourglass aria-hidden="true" />
                  ) : phase === 'error' ? (
                    <CircleAlert aria-hidden="true" />
                  ) : (
                    <SearchX aria-hidden="true" />
                  )}
                  <p role={phase === 'error' ? 'alert' : 'status'}>
                    {phase === 'loading'
                      ? 'Loading sample incidents…'
                      : phase === 'error'
                        ? 'Could not load the sample archive.'
                        : 'No incidents match these filters.'}
                  </p>
                  <button
                    type="button"
                    className="portal-action"
                    disabled={!ready}
                    onClick={() => {
                      apply(defaults)
                      list.current?.focus()
                    }}
                  >
                    {phase === 'loading' ? 'Finish loading' : phase === 'error' ? 'Retry' : 'Clear filters'}
                  </button>
                </div>
              )}
            </div>
            <div className="portal-map-area">
              <PortalMap
                key={JSON.stringify(applied)}
                items={rows}
                ready={ready}
                onOpen={open}
                hrefFor={incidentHref}
                returnPin={returnPin}
              />
            </div>
          </div>
          {active && (
            <PortalDetail key={active.id} item={active} ready={ready} onBack={close} backHref={route(view)} />
          )}
        </>
      )}
    </section>
  )
}
