import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, FileText } from 'lucide-react'
import { workspaceStates } from '../data/content.mjs'
import logo from '../generated/app-icon.json'
import '../generated/tenant.css'
import { Button, Input } from './controls'
import { useDemoReady } from './useDemoReady'
import './controls.css'
import './workspace.css'

export const sampleDocuments = [
  {
    id: 'guide',
    title: 'Field guide',
    category: 'Workshop',
    updated: '12 June',
    summary: 'A pocket guide for the first day of the workshop. Hand a copy to each group at registration.',
    tasks: [
      'Print one copy per group.',
      'Place a sample at the welcome desk.',
      'Keep spare copies in the studio.',
    ],
  },
  {
    id: 'brief',
    title: 'Team briefing',
    category: 'Planning',
    updated: '10 June',
    summary: 'A short introduction to the activities planned for the afternoon.',
    tasks: ['Check the room schedule.', 'Introduce the group leaders.', 'Allow time for questions.'],
  },
  {
    id: 'notes',
    title: 'Workshop notes',
    category: 'Workshop',
    updated: '8 June',
    summary: 'A shared outline for taking notes during each practical session.',
    tasks: ['Record each exercise.', 'List open questions.', 'Collect the notes at the end of the session.'],
  },
  {
    id: 'venue',
    title: 'Venue guide',
    category: 'Planning',
    updated: '6 June',
    summary: 'Directions to the studio and an overview of the spaces available for group work.',
    tasks: ['Mark the accessible entrance.', 'Check the room signs.', 'Include the quiet room.'],
  },
]

type State = 'list' | 'detail' | 'loading' | 'empty' | 'error'
type Props = { initial?: State; documents?: typeof sampleDocuments }

export function Workspace({ initial = 'list', documents = sampleDocuments }: Props) {
  const ready = useDemoReady()
  const [tenant, setTenant] = useState(false)
  const [state, setState] = useState<State>(initial)
  const [query, setQuery] = useState(initial === 'empty' ? 'Budget' : '')
  const [selection, setSelection] = useState(documents[0]?.id)
  const selectedButton = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const nextFocus = useRef<typeof search | typeof back | null>(null)
  const matches = documents.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()))
  const active = matches.find((item) => item.id === selection) ?? matches[0]
  const detail = state === 'detail'
  const unavailable = state === 'loading' || state === 'error'

  useLayoutEffect(() => {
    nextFocus.current?.current?.focus()
    nextFocus.current = null
  })

  function showList() {
    nextFocus.current = selectedButton
    setState('list')
  }

  function reset() {
    nextFocus.current = search
    setQuery('')
    setState('list')
  }

  return (
    <section
      className={tenant ? 'ng-workspace sample-tenant' : 'ng-workspace'}
      data-ng-theme="auto"
      aria-label="Document library"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && detail) showList()
      }}
    >
      <div className="work-shell">
        <header className="work-header">
          <img src={logo.src} width="30" height="30" alt="" />
          <h2>NG-SOS Library</h2>
        </header>
        {unavailable ? (
          <div className="work-message">
            {state === 'loading' ? (
              <>
                <p role="status">Loading documents…</p>
                <Button disabled={!ready} onClick={reset}>
                  Finish loading
                </Button>
              </>
            ) : (
              <>
                <p role="alert">Documents could not be loaded. Check your connection and try again.</p>
                <Button disabled={!ready} onClick={reset}>
                  Try again
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="work-body" data-detail={detail}>
            <div className="work-list">
              <Input
                label="Search documents"
                type="search"
                ref={search}
                value={query}
                disabled={!ready}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setState('list')
                }}
              />
              <p role="status">
                {active
                  ? `${matches.length} ${matches.length === 1 ? 'document' : 'documents'}`
                  : query
                    ? `No documents match “${query}”.`
                    : 'No documents available.'}
              </p>
              {active ? (
                <ul>
                  {matches.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        disabled={!ready}
                        ref={item === active ? selectedButton : undefined}
                        aria-current={item === active ? 'true' : undefined}
                        onClick={() => {
                          nextFocus.current = back
                          setSelection(item.id)
                          setState('detail')
                        }}
                      >
                        <FileText size={18} aria-hidden="true" />
                        <span>
                          {item.title}
                          <small>{item.category}</small>
                        </span>
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                query && (
                  <Button disabled={!ready} onClick={reset}>
                    Clear search
                  </Button>
                )
              )}
            </div>
            {active && (
              <article aria-label="Document detail" className="work-detail">
                {detail && (
                  <Button ref={back} disabled={!ready} variant="secondary" onClick={showList}>
                    <ArrowLeft size={16} aria-hidden="true" /> Back to list
                  </Button>
                )}
                <p className="work-meta">
                  {active.category} · Updated {active.updated}
                </p>
                <h3>{active.title}</h3>
                <p>{active.summary}</p>
                <h4>Preparation</h4>
                <ul>
                  {active.tasks.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ul>
              </article>
            )}
          </div>
        )}
      </div>
      <div className="work-options" role="group" aria-label="Example settings">
        <label>
          Example state
          <select
            value={state}
            disabled={!ready}
            onChange={(event) => {
              const view = event.target.value as State
              setQuery(view === 'empty' ? 'Budget' : '')
              setState(view)
            }}
          >
            {workspaceStates.map(([label, value]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={tenant}
            disabled={!ready}
            onChange={(event) => setTenant(event.target.checked)}
          />
          Sample tenant header
        </label>
      </div>
    </section>
  )
}
