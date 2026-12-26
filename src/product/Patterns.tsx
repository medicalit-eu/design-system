import { SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useDemoReady } from './useDemoReady'
import { Badge, Button, Input, Table } from './controls'

const drafts = [
  { id: 'a', title: 'Field guide', format: 'A4', owner: 'Alex Rivera' },
  { id: 'b', title: 'Team briefing', format: 'Slides', owner: 'Alex Rivera' },
  { id: 'c', title: 'Workshop notes', format: 'A4', owner: 'Sam Lee' },
]

const fields = [
  { key: 'format', label: 'Format' },
  { key: 'owner', label: 'Owner' },
] as const
type Field = (typeof fields)[number]['key']
type Selection = Record<Field, string[]>
const choices = fields.map(({ key, label }) => ({
  key,
  label,
  values: [...new Set(drafts.map((file) => file[key]))],
}))

function DraftFilters({
  selected,
  onChange,
  disabled,
}: {
  selected: Selection
  onChange: (next: Selection) => void
  disabled: boolean
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const active = fields.flatMap(({ key, label }) => selected[key].map((value) => ({ key, label, value })))
  const change = (key: Field, value: string, checked: boolean) => {
    const values = checked ? [...selected[key], value] : selected[key].filter((item) => item !== value)
    onChange({ ...selected, [key]: values })
  }

  return (
    <div className="ng-stack">
      <div className="ng-actions ng-filters">
        <Button
          variant="secondary"
          ref={toggle}
          disabled={disabled}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <SlidersHorizontal aria-hidden="true" /> Filters
        </Button>
        {active.map(({ key, label, value }, index) => (
          <Button
            key={key + value}
            className="ng-filter"
            variant="secondary"
            disabled={disabled}
            aria-label={`Remove ${label}: ${value}`}
            onClick={({ currentTarget }) => {
              const next =
                index < active.length - 1
                  ? currentTarget.nextElementSibling
                  : currentTarget.previousElementSibling
              if (next instanceof HTMLElement) next.focus()
              change(key, value, false)
            }}
          >
            <span>
              <span className="ng-filter-label">{label} · </span>
              {value}
            </span>
            <X aria-hidden="true" />
          </Button>
        ))}
        {active.length > 1 && (
          <Button
            variant="secondary"
            disabled={disabled}
            onClick={() => {
              toggle.current?.focus()
              onChange({ format: [], owner: [] })
            }}
          >
            Clear filters
          </Button>
        )}
      </div>
      <div id={id} hidden={!open}>
        <div className="ng-actions ng-filter-fields">
          {choices.map(({ key, label, values }) => (
            <fieldset key={key}>
              <legend>{label}</legend>
              {values.map((value) => (
                <label key={value}>
                  <input
                    type="checkbox"
                    checked={selected[key].includes(value)}
                    onChange={(event) => change(key, value, event.target.checked)}
                  />
                  {value}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Patterns() {
  const ready = useDemoReady()
  const [selected, setSelected] = useState<Selection>({ format: ['A4'], owner: ['Alex Rivera'] })
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState('')
  const [name, setName] = useState('')
  const [files, setFiles] = useState(drafts)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [returning, setReturning] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!editing) trigger.current?.focus()
  }, [editing])

  const rows = files
    .filter((file) => file.title.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((file) => fields.every(({ key }) => !selected[key].length || selected[key].includes(file[key])))
    .map((file) => ({
      id: file.id,
      cells: [
        file.title,
        file.format,
        file.owner,
        <Button
          variant="secondary"
          ref={returning === file.id ? trigger : undefined}
          disabled={!ready}
          aria-label={`Rename ${file.title}`}
          onClick={() => {
            setReturning(file.id)
            setName(file.title)
            setEditing(file.id)
            setNotice('')
          }}
        >
          Rename
        </Button>,
      ],
    }))

  return (
    <div className="ng-library">
      <div className="ng-heading">
        Document library <Badge>Sample drafts</Badge>
      </div>
      {editing ? (
        <form
          className="ng-stack"
          onSubmit={(event) => {
            event.preventDefault()
            const title = name.trim()
            if (!title) {
              setError('Enter a document name.')
              event.currentTarget.querySelector('input')?.focus()
              return
            }
            setFiles(files.map((file) => (file.id === editing ? { ...file, title } : file)))
            setQuery('')
            setEditing('')
            setNotice(`Draft renamed to “${title}”.`)
          }}
        >
          <Input
            autoFocus
            label="Document name"
            value={name}
            maxLength={60}
            error={error}
            hint="Use up to 60 characters."
            onChange={(event) => {
              setName(event.target.value)
              setError('')
            }}
          />
          <div className="ng-actions">
            <Button type="submit">Save changes</Button>
            <Button
              variant="secondary"
              onClick={() => {
                setEditing('')
                setError('')
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          <Input
            label="Search drafts"
            disabled={!ready}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setNotice('')
            }}
          />
          <DraftFilters
            disabled={!ready}
            selected={selected}
            onChange={(next) => {
              setSelected(next)
              setNotice('')
            }}
          />
          <Table
            caption="Drafts"
            columns={['Title', 'Format', 'Owner', 'Action']}
            rows={rows}
            empty="No matching drafts. Change the search or remove a filter."
          />
        </>
      )}
      <span className="ng-note" role="status">
        {notice ||
          (editing ? 'Changes last until you reload this page.' : `${rows.length} of ${files.length} drafts`)}
      </span>
    </div>
  )
}
