import { CircleAlert, Hourglass, Search as Magnifier, SearchX } from 'lucide-react'
import { useId, useRef } from 'react'
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'danger'
  busy?: boolean
}

export function Button({
  variant = 'primary',
  busy,
  type = 'button',
  children,
  onClick,
  className = '',
  ...props
}: ButtonProps) {
  // A busy action stays in the focus order. Disable repeated activation, including submit.
  return (
    <button
      {...props}
      className={`ng-button ng-button--${variant} ${className}`.trim()}
      type={type}
      aria-busy={busy || props['aria-busy']}
      aria-disabled={busy || props['aria-disabled']}
      onClick={(event) => (busy ? event.preventDefault() : onClick?.(event))}
    >
      {busy && <span className="ng-spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}

/** The line above a control. An error has its place beside the label, so the form never moves. */
export function FieldHead({ id, label, error }: { id: string; label: string; error?: string | false }) {
  return (
    <div className="ng-field-head">
      <label htmlFor={id}>{label}</label>
      {error && (
        <span id={`${id}-error`} role="alert" title={error}>
          <CircleAlert aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}
    </div>
  )
}

type InputProps = ComponentProps<'input'> & {
  label: string
  hint?: string
  error?: string
}

export function Input({ label, hint, error, id, ...props }: InputProps) {
  const localId = useId()
  const field = id ?? localId
  return (
    <div className="ng-field">
      <FieldHead id={field} label={label} error={error} />
      <input
        {...props}
        id={field}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={
          [props['aria-describedby'], error && `${field}-error`, hint && `${field}-help`]
            .filter(Boolean)
            .join(' ') || undefined
        }
      />
      {hint && <span id={`${field}-help`}>{hint}</span>}
    </div>
  )
}

/** The one field without a visible label. The magnifier and the placeholder say more than the word. */
export function Search({
  label,
  placeholder = label,
  onChange,
  ...props
}: Omit<ComponentProps<'input'>, 'onChange'> & { label: string; onChange: (value: string) => void }) {
  return (
    <div className="ng-field ng-search">
      <Magnifier aria-hidden="true" />
      <input
        {...props}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

type FeedbackProps = { children: ReactNode; tone?: 'neutral' | 'info' | 'success' | 'warning' | 'error' }

export function Badge({ children, tone = 'neutral' }: FeedbackProps) {
  return (
    <span className="ng-badge" data-tone={tone}>
      {children}
    </span>
  )
}

export function Alert({ children, tone = 'info' }: FeedbackProps) {
  return (
    <div className="ng-alert" data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}

export function Card({
  title,
  children,
  expanded = true,
}: {
  title: string
  children: ReactNode
  expanded?: boolean
}) {
  return (
    <details className="ng-card" open={expanded}>
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  )
}

export type TableRow = { id: string; cells: ReactNode[] }

export function Table({
  caption,
  columns,
  rows,
  loading = false,
  error,
  empty = 'No results.',
}: {
  caption: string
  columns: string[]
  rows: TableRow[]
  loading?: boolean
  error?: string
  empty?: ReactNode
}) {
  const message = loading ? 'Loading…' : error || (!rows.length && empty)
  return (
    <div className="ng-table" role="region" aria-label={caption} tabIndex={0}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {message ? (
            <tr>
              <td colSpan={columns.length}>
                <span className="ng-result" role={error && !loading ? 'alert' : 'status'}>
                  {loading ? (
                    <Hourglass aria-hidden="true" size={18} />
                  ) : error ? (
                    <CircleAlert aria-hidden="true" size={18} />
                  ) : (
                    <SearchX aria-hidden="true" size={18} />
                  )}
                  {message}
                </span>
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, index) =>
                  index === 0 ? (
                    <th key={columns[index]} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={columns[index]}>{cell}</td>
                  ),
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

// showModal makes the document inert, but an embedded story can still tab into
// the parent frame. Keep the two boundaries inside the open dialog.
export function wrapDialogFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('*')).filter(
    (node) =>
      node.tabIndex >= 0 &&
      !node.matches(':disabled') &&
      !node.closest('[inert]') &&
      node.getClientRects().length > 0 &&
      getComputedStyle(node).visibility === 'visible',
  )
  const first = controls[0]
  const last = controls.at(-1)
  if (!first || !last || event.target !== (event.shiftKey ? first : last)) return
  event.preventDefault()
  const target = event.shiftKey ? last : first
  target.focus()
}

export function Dialog({
  trigger,
  title,
  children,
  confirm,
  destructive = false,
  onConfirm,
}: {
  trigger: string
  title: string
  children: ReactNode
  confirm: string
  destructive?: boolean
  onConfirm: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const bodyId = useId()
  return (
    <>
      <Button
        variant={destructive ? 'secondary' : 'primary'}
        ref={opener}
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        {trigger}
      </Button>
      <dialog
        ref={ref}
        className="ng-dialog"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        onKeyDown={wrapDialogFocus}
        onClose={() => opener.current?.focus()}
      >
        <h2 id={titleId}>{title}</h2>
        <div id={bodyId}>{children}</div>
        <div className="ng-actions">
          <Button variant="secondary" onClick={() => ref.current?.close()}>
            Cancel
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            onClick={() => {
              ref.current?.close()
              onConfirm()
            }}
          >
            {confirm}
          </Button>
        </div>
      </dialog>
    </>
  )
}
