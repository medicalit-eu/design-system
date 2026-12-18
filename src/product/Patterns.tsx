import { useEffect, useRef, useState } from 'react'
import { InteractiveExample } from './InteractiveExample'
import { Badge, Button, Input, Table } from './controls'

const drafts = [
  { id: 'a', title: 'Field guide', format: 'A4' },
  { id: 'b', title: 'Team briefing', format: 'Slides' },
  { id: 'c', title: 'Workshop notes', format: 'A4' },
]

export function Patterns() {
  return (
    <InteractiveExample>
      <Library />
    </InteractiveExample>
  )
}

function Library() {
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
    .map((file) => ({
      id: file.id,
      cells: [
        file.title,
        file.format,
        <Button
          variant="secondary"
          ref={returning === file.id ? trigger : undefined}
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
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setNotice('')
            }}
          />
          <Table
            caption="Drafts"
            columns={['Title', 'Format', 'Action']}
            rows={rows}
            empty="No matching drafts. Try a shorter search."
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
