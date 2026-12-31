import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Button, Search } from '../controls'
import { Face, Popover, Sheet } from './parts'

/** What can be filtered. The field `person` shows the photos of people. */
export type Fields = Record<string, { label: string; values: string[] }>
/** The chosen values in the order of choosing, so that a new chip never moves the others. */
export type Chosen = { field: string; value: string }[]
type Props = { fields: Fields; chosen: Chosen; onChange: (next: Chosen) => void; disabled?: boolean }

const facesInRow = 4
const searchFrom = 8

export const valuesOf = (chosen: Chosen, field: string) =>
  chosen.filter((item) => item.field === field).map(({ value }) => value)

const toggled = (chosen: Chosen, field: string, value: string): Chosen =>
  valuesOf(chosen, field).includes(value)
    ? chosen.filter((item) => item.field !== field || item.value !== value)
    : [...chosen, { field, value }]

const withCount = (label: string, count: number) => label + (count ? `, ${count} selected` : '')

function Choices({
  field,
  values,
  chosen,
  onChange,
}: Omit<Props, 'fields'> & { field: string; values: string[] }) {
  const selected = valuesOf(chosen, field)
  return values.map((value) => (
    <label key={value} className="flow-choice">
      <input
        type="checkbox"
        checked={selected.includes(value)}
        onChange={() => onChange(toggled(chosen, field, value))}
      />
      {field === 'person' && <Face name={value} />}
      {value}
    </label>
  ))
}

/** The list inside of a popover. It keeps its size while people search in it. */
function ChoiceList({
  fields,
  field,
  values,
  chosen,
  onChange,
}: Props & { field: string; values: string[] }) {
  const [query, setQuery] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const { label } = fields[field]
  const found = values.filter((value) => value.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div className="flow-choices" ref={root}>
      {values.length >= searchFrom && (
        <Search label={`Find a ${label.toLowerCase()}`} value={query} onChange={setQuery} />
      )}
      <div className="flow-choice-list" style={{ '--rows': values.length } as React.CSSProperties}>
        <Choices field={field} values={found} chosen={chosen} onChange={onChange} />
        {!found.length && <p className="flow-none">No match</p>}
      </div>
      <Button
        variant="secondary"
        disabled={!valuesOf(chosen, field).some((value) => values.includes(value))}
        onClick={() => {
          root.current?.querySelector('input')?.focus()
          onChange(chosen.filter((item) => item.field !== field || !values.includes(item.value)))
        }}
      >
        Clear selection
      </Button>
    </div>
  )
}

export function PeopleFilter({ fields, chosen, onChange, disabled }: Props) {
  const selected = valuesOf(chosen, 'person')
  const names = fields.person.values
  const rest = names.slice(facesInRow)
  const hidden = rest.filter((name) => selected.includes(name)).length
  return (
    <div className="flow-people" role="group" aria-label="People">
      {names.slice(0, facesInRow).map((name) => (
        <button
          key={name}
          type="button"
          className="flow-person"
          aria-label={name}
          title={name}
          aria-pressed={selected.includes(name)}
          disabled={disabled}
          onClick={() => onChange(toggled(chosen, 'person', name))}
        >
          <Face name={name} />
        </button>
      ))}
      <Popover
        title="More people"
        className="flow-person"
        aria-label={withCount(`${rest.length} more people`, hidden)}
        data-active={hidden > 0}
        disabled={disabled}
        opener={<span className="flow-face">+{rest.length}</span>}
      >
        <ChoiceList fields={fields} field="person" values={rest} chosen={chosen} onChange={onChange} />
      </Popover>
    </div>
  )
}

export function ListFilter({ fields, field, chosen, onChange, disabled }: Props & { field: string }) {
  const { label, values } = fields[field]
  const count = valuesOf(chosen, field).length
  return (
    <Popover
      title={label}
      className="flow-filter"
      aria-label={withCount(label, count)}
      data-active={count > 0}
      disabled={disabled}
      opener={
        <>
          {label}
          <ChevronDown aria-hidden="true" />
        </>
      }
    >
      <ChoiceList fields={fields} field={field} values={values} chosen={chosen} onChange={onChange} />
    </Popover>
  )
}

/** All filters of a phone behind one button. */
export function FilterSheet({
  fields,
  chosen,
  onChange,
  disabled,
  result,
  sort,
}: Props & { result: string; sort?: React.ReactNode }) {
  const id = useId()
  return (
    <Sheet
      title="Filters"
      className="flow-filters"
      disabled={disabled}
      opener={
        <>
          <SlidersHorizontal aria-hidden="true" />
          Filters
        </>
      }
      actions={(close) => (
        <>
          <ClearFilters chosen={chosen} onChange={onChange} />
          <Button onClick={close}>Show {result}</Button>
        </>
      )}
    >
      {() => (
        <>
          {sort}
          {Object.entries(fields).map(([field, { label, values }]) => (
            <div key={field} role="group" aria-labelledby={id + field}>
              <h3 id={id + field}>{label}</h3>
              <div className="flow-choice-grid">
                <Choices field={field} values={values} chosen={chosen} onChange={onChange} />
              </div>
            </div>
          ))}
        </>
      )}
    </Sheet>
  )
}

export function ClearFilters({ chosen, onChange, disabled }: Omit<Props, 'fields'>) {
  return (
    <Button
      variant="secondary"
      className="flow-clear"
      aria-label="Clear filters"
      disabled={disabled || !chosen.length}
      onClick={() => onChange([])}
    >
      <span>
        Clear<span className="flow-long"> filters</span>
      </span>
    </Button>
  )
}

/** The line is always there and keeps its height, so the results below never move. */
export function ActiveFilters({
  fields,
  chosen,
  onChange,
  disabled,
  result,
  onEmpty,
}: Props & { result: string; onEmpty: () => void }) {
  return (
    <div className="flow-line">
      <span className="flow-count" role="status">
        {result}
      </span>
      {/* Without working chips the row itself takes the focus, so that the keyboard can scroll it. */}
      <div
        className="flow-chips"
        role="group"
        aria-label="Active filters"
        tabIndex={disabled ? 0 : undefined}
      >
        {chosen.map(({ field, value }) => {
          const { label } = fields[field]
          return (
            <Button
              key={field + value}
              variant="secondary"
              className="flow-chip"
              disabled={disabled}
              aria-label={`Remove ${label}: ${value}`}
              onClick={({ currentTarget }) => {
                const next = currentTarget.nextElementSibling ?? currentTarget.previousElementSibling
                if (next instanceof HTMLElement) next.focus()
                else onEmpty()
                onChange(toggled(chosen, field, value))
              }}
            >
              <span>
                <span className="flow-chip-field">{label} · </span>
                {value}
              </span>
              <X aria-hidden="true" />
            </Button>
          )
        })}
      </div>
      <ClearFilters
        disabled={disabled}
        chosen={chosen}
        onChange={(next) => {
          onEmpty()
          onChange(next)
        }}
      />
    </div>
  )
}
