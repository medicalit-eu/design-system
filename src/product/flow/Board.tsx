import { CalendarDays, ChevronDown, ChevronsUp, Clock3, TriangleAlert } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Badge, Search } from '../controls'
import { AddInPlace, type Request } from './AddInPlace'
import {
  customers,
  day,
  me,
  people,
  projects,
  states,
  today,
  type Deadline,
  type State,
  type Task,
} from './data'
import { ActiveFilters, FilterSheet, ListFilter, PeopleFilter, valuesOf, type Chosen } from './Filters'
import { Face } from './parts'

const fields = {
  person: { label: 'Person', values: people.map(({ name }) => name) },
  project: { label: 'Project', values: projects },
  customer: { label: 'Customer', values: customers },
}

const until = ({ soon, due = '9' }: Task) => (soon ? '0' : due)
const orders = {
  Deadline: (a: Task, b: Task) => until(a).localeCompare(until(b)) || a.id - b.id,
  Title: (a: Task, b: Task) => a.title.localeCompare(b.title),
  Number: (a: Task, b: Task) => a.id - b.id,
}
type Order = keyof typeof orders

const number = (task: Task) => 'T-' + task.id

function matches(task: Task, chosen: Chosen, query: string) {
  const term = query.trim().toLowerCase()
  return (
    [task.title, task.description, number(task)].some((text) => text.toLowerCase().includes(term)) &&
    (['person', 'project', 'customer'] as const).every((field) => {
      const values = valuesOf(chosen, field)
      return !values.length || values.includes(task[field] ?? '')
    })
  )
}

function SortOrder({
  value,
  onChange,
  disabled,
}: {
  value: Order
  onChange: (next: Order) => void
  disabled: boolean
}) {
  const id = useId()
  return (
    <div className="ng-field flow-sort">
      <label htmlFor={id}>Sort by</label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as Order)}
      >
        {Object.keys(orders).map((order) => (
          <option key={order}>{order}</option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" />
    </div>
  )
}

function Due({ due, soon, state }: Task) {
  if (soon)
    return (
      <Badge>
        <ChevronsUp aria-hidden="true" />
        ASAP
      </Badge>
    )
  if (!due) return null
  if (state !== 'Done' && due < today)
    return (
      <Badge tone="error">
        <TriangleAlert aria-hidden="true" />
        Overdue · {day(due)}
      </Badge>
    )
  if (state !== 'Done' && due === today)
    return (
      <Badge tone="warning">
        <Clock3 aria-hidden="true" />
        Due today
      </Badge>
    )
  return (
    <Badge>
      <CalendarDays aria-hidden="true" />
      {day(due)}
    </Badge>
  )
}

const showCard = (card: HTMLLIElement | null) => card?.scrollIntoView({ block: 'nearest', inline: 'nearest' })

function Column({
  state,
  tasks,
  latest,
  request,
  children,
}: {
  state: State
  tasks: Task[]
  latest?: number
  request?: Request
  children: ReactNode
}) {
  const id = useId()
  const list = useRef<HTMLUListElement>(null)

  // Show the end of the list, where the new task will appear.
  useLayoutEffect(() => {
    if (request) list.current!.scrollTop = list.current!.scrollHeight
  }, [request])

  return (
    <section className="flow-column" aria-labelledby={id}>
      <div className="flow-column-head">
        <h3 id={id}>{state}</h3>
        <span>{tasks.length}</span>
      </div>
      <ul className="flow-cards" ref={list} aria-labelledby={id} tabIndex={0}>
        {tasks.map((task) => (
          <li key={task.id} className="flow-card" ref={task.id === latest ? showCard : undefined}>
            <div>
              <span className="flow-number">{number(task)}</span>
              <Due {...task} />
            </div>
            <strong>{task.title}</strong>
            <div>
              <span className="flow-context">
                {[task.project, task.customer].filter(Boolean).join(' · ')}
              </span>
              <Face named name={task.person} />
            </div>
          </li>
        ))}
        {!tasks.length && <li className="flow-none">No matching tasks</li>}
      </ul>
      {children}
    </section>
  )
}

export function Board({
  tasks,
  onAdd,
  request,
  onRequest,
  ready,
}: {
  tasks: Task[]
  onAdd: (task: Task) => void
  request?: Request
  onRequest: (request?: Request) => void
  ready: boolean
}) {
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<Chosen>([])
  const [order, setOrder] = useState<Order>('Deadline')
  const [added, setAdded] = useState<number[]>([])
  const toolbar = useRef<HTMLDivElement>(null)

  // What somebody has just added stays in sight and below the others until they search, filter or sort again.
  const shown = tasks
    .filter((task) => added.includes(task.id) || matches(task, chosen, query))
    .sort((a, b) => added.indexOf(a.id) - added.indexOf(b.id) || orders[order](a, b))
  const result = `${shown.length} ${shown.length === 1 ? 'task' : 'tasks'}`

  function filter(next: Chosen) {
    setChosen(next)
    setAdded([])
  }
  function add(state: State, title: string, deadline?: Deadline) {
    const id = Math.max(...tasks.map((task) => task.id)) + 1
    onAdd({
      id,
      state,
      title,
      due: deadline?.day,
      soon: deadline && !deadline.day,
      description: '',
      // A new task takes over the person, project and customer that the board shows.
      person: valuesOf(chosen, 'person')[0] ?? me,
      project: valuesOf(chosen, 'project')[0],
      customer: valuesOf(chosen, 'customer')[0],
    })
    setAdded([...added, id])
  }

  const filters = { fields, chosen, onChange: filter, disabled: !ready }
  const sort = (
    <SortOrder
      value={order}
      onChange={(next) => {
        setOrder(next)
        setAdded([])
      }}
      disabled={!ready}
    />
  )
  return (
    <>
      <div className="flow-toolbar" ref={toolbar}>
        <Search
          label="Search tasks"
          placeholder="Title, description or number"
          value={query}
          disabled={!ready}
          onChange={(next) => {
            setQuery(next)
            setAdded([])
          }}
        />
        <PeopleFilter {...filters} />
        <ListFilter field="project" {...filters} />
        <ListFilter field="customer" {...filters} />
        <FilterSheet {...filters} result={result} sort={sort} />
        {sort}
      </div>
      <ActiveFilters
        {...filters}
        result={result}
        onEmpty={() =>
          [...toolbar.current!.querySelectorAll<HTMLElement>('.flow-filter, .flow-filters')]
            .find((button) => button.getClientRects().length)
            ?.focus()
        }
      />
      <div className="flow-columns">
        {states.map((state) => (
          <Column
            key={state}
            state={state}
            tasks={shown.filter((task) => task.state === state)}
            latest={added.at(-1)}
            request={request?.place === state ? request : undefined}
          >
            <AddInPlace
              deadline
              noun="task"
              place={state}
              disabled={!ready}
              request={request?.place === state ? request : undefined}
              onOpen={() => onRequest({ place: state })}
              onClose={() => onRequest()}
              onAdd={(title, due) => add(state, title, due)}
            />
          </Column>
        ))}
      </div>
    </>
  )
}
