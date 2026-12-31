import { useEffect, useRef, useState } from 'react'
import { useDemoReady } from './useDemoReady'
import { Badge, Button, Input, Search, Table } from './controls'
import { ActiveFilters, FilterSheet, ListFilter, valuesOf, type Chosen } from './flow/Filters'
import './controls.css'
import './flow.css'

const drafts = [
  { id: 'a', title: 'Field guide', format: 'A4', owner: 'Alex Rivera' },
  { id: 'b', title: 'Team briefing', format: 'Slides', owner: 'Alex Rivera' },
  { id: 'c', title: 'Workshop notes', format: 'A4', owner: 'Sam Lee' },
]

const fields = {
  format: { label: 'Format', values: ['A4', 'Slides'] },
  owner: { label: 'Owner', values: ['Alex Rivera', 'Sam Lee'] },
}

export function Patterns() {
  const ready = useDemoReady()
  const [selected, setSelected] = useState<Chosen>([
    { field: 'format', value: 'A4' },
    { field: 'owner', value: 'Alex Rivera' },
  ])
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState('')
  const [name, setName] = useState('')
  const [files, setFiles] = useState(drafts)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [returning, setReturning] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!editing) trigger.current?.focus()
  }, [editing])

  const rows = files
    .filter((file) => file.title.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((file) =>
      (['format', 'owner'] as const).every((field) => {
        const values = valuesOf(selected, field)
        return !values.length || values.includes(file[field])
      }),
    )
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

  const result = `${rows.length} ${rows.length === 1 ? 'draft' : 'drafts'}`
  const filters = {
    fields,
    chosen: selected,
    disabled: !ready,
    onChange: (next: Chosen) => {
      setSelected(next)
      setNotice('')
    },
  }

  return (
    <div className="ng-library ng-flow">
      <div className="ng-heading">
        Document library <Badge>Sample drafts</Badge>
      </div>
      {editing ? (
        <form
          className="ng-stack"
          noValidate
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
            required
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
            <Button
              variant="secondary"
              onClick={() => {
                setEditing('')
                setError('')
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      ) : (
        <div className="flow-work">
          <div className="flow-toolbar" ref={toolbar}>
            <Search
              label="Search drafts"
              placeholder="Title"
              disabled={!ready}
              value={query}
              onChange={(next) => {
                setQuery(next)
                setNotice('')
              }}
            />
            <ListFilter field="format" {...filters} />
            <ListFilter field="owner" {...filters} />
            <FilterSheet {...filters} result={result} />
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
          <Table
            caption="Drafts"
            columns={['Title', 'Format', 'Owner', 'Action']}
            rows={rows}
            empty="No matching drafts. Change the search or remove a filter."
          />
        </div>
      )}
      <span className="ng-note" role="status">
        {notice}
      </span>
    </div>
  )
}
