import { Plus, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Button, Input } from '../controls'
import type { Deadline } from './data'
import { DeadlineField } from './DeadlineField'

export type Request = { place: string }

/**
 * A plus with the name of the thing at the end of the place where it will appear.
 * Enter saves and offers the next one. Escape returns to the plus.
 */
export function AddInPlace({
  noun,
  place,
  request,
  onOpen,
  onClose,
  onAdd,
  deadline = false,
  disabled,
}: {
  noun: string
  place?: string
  request?: Request
  onOpen: () => void
  onClose: () => void
  onAdd: (title: string, due?: Deadline) => void
  deadline?: boolean
  disabled?: boolean
}) {
  const [title, setTitle] = useState('')
  const [due, setDue] = useState<Deadline>()
  const [error, setError] = useState('')
  const plus = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const returning = useRef(false)

  // Every request focuses the title, also when the form is open already.
  useLayoutEffect(() => {
    if (request) field.current?.focus()
    else if (returning.current) plus.current?.focus()
    returning.current = false
  }, [request])

  function close() {
    returning.current = true
    setTitle('')
    setDue(undefined)
    setError('')
    onClose()
  }

  return (
    <div className="flow-add">
      {request ? (
        <form
          noValidate
          aria-label={`New ${noun}`}
          onSubmit={(event) => {
            event.preventDefault()
            event.currentTarget.querySelector<HTMLElement>('[popover]')?.hidePopover()
            field.current?.focus()
            if (!title.trim()) return setError('Enter a title.')
            onAdd(title.trim(), due)
            setTitle('')
            setDue(undefined)
          }}
          onKeyDown={(event) => {
            // Escape closes the innermost thing first.
            if (event.key === 'Escape' && !event.currentTarget.querySelector(':popover-open')) close()
          }}
        >
          <Input
            required
            ref={field}
            label="Title"
            autoComplete="off"
            value={title}
            error={error}
            onChange={(event) => {
              setTitle(event.target.value)
              setError('')
            }}
          />
          <div className="flow-add-actions">
            {deadline && <DeadlineField value={due} onChange={setDue} />}
            <Button type="submit">Add</Button>
          </div>
          <button type="button" className="flow-icon" aria-label="Close" onClick={close}>
            <X aria-hidden="true" />
          </button>
        </form>
      ) : (
        <button
          type="button"
          className="flow-plus"
          ref={plus}
          disabled={disabled}
          aria-label={`Add ${noun}` + (place ? ` to ${place}` : '')}
          onClick={onOpen}
        >
          <Plus aria-hidden="true" />
          Add {noun}
        </button>
      )}
    </div>
  )
}
