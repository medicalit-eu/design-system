import { X } from 'lucide-react'
import { useId, useRef } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { Button, wrapDialogFocus } from '../controls'
import { people } from './data'

/** A person in a circle of a constant size. Name it only where no text beside it does. */
export function Face({ name, named = false }: { name: string; named?: boolean }) {
  const { photo, color } = people.find((person) => person.name === name)!
  const initials = name.replace(/(\p{L})\p{L}*\s*/gu, '$1')
  return (
    <span
      className="flow-face"
      data-color={color}
      data-initials={photo ? undefined : initials}
      {...(named ? { role: 'img', 'aria-label': name, title: name } : { 'aria-hidden': true })}
    >
      {photo && <img src={photo} alt="" />}
    </span>
  )
}

type OpenerProps = Omit<ComponentProps<typeof Button>, 'popover' | 'popoverTarget'>

/** A button and what it opens above the page. The browser closes it and returns the focus. */
export function Popover({
  title,
  opener,
  children,
  wide,
  focus = 'input, button',
  onOpen,
  ...props
}: OpenerProps & {
  title: string
  opener: ReactNode
  wide?: boolean
  /** What gets the focus first. */
  focus?: string
  onOpen?: () => void
}) {
  const id = useId()
  return (
    <>
      <Button variant="secondary" {...props} aria-haspopup="dialog" popoverTarget={id}>
        {opener}
      </Button>
      <div
        className="flow-popover"
        data-wide={wide}
        id={id}
        popover="auto"
        role="dialog"
        aria-label={title}
        onBeforeToggle={(event) => event.newState === 'open' && onOpen?.()}
        onToggle={(event) => {
          if (event.newState === 'open') event.currentTarget.querySelector<HTMLElement>(focus)?.focus()
        }}
      >
        {children}
      </div>
    </>
  )
}

/** A button and the sheet that it opens at the bottom of a phone. */
export function Sheet({
  title,
  opener,
  children,
  actions,
  ...props
}: Omit<OpenerProps, 'children'> & {
  title: string
  opener: ReactNode
  children: (close: () => void) => ReactNode
  actions?: (close: () => void) => ReactNode
}) {
  const sheet = useRef<HTMLDialogElement>(null)
  const id = useId()
  const close = () => sheet.current?.close()
  return (
    <>
      <Button
        variant="secondary"
        {...props}
        aria-haspopup="dialog"
        onClick={({ currentTarget }) => {
          // Safari does not focus a button on a tap. The dialog returns the focus to what had it.
          currentTarget.focus()
          sheet.current?.showModal()
        }}
      >
        {opener}
      </Button>
      <dialog
        className="ng-dialog flow-sheet"
        ref={sheet}
        aria-labelledby={id}
        onKeyDown={wrapDialogFocus}
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <div className="flow-sheet-head">
          <h2 id={id}>{title}</h2>
          <button type="button" className="flow-icon" aria-label="Close" onClick={close}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="flow-sheet-body">{children(close)}</div>
        {actions && <div className="flow-sheet-actions">{actions(close)}</div>}
      </dialog>
    </>
  )
}
