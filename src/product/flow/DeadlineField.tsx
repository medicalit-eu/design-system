import { CalendarDays, Check, ChevronLeft, ChevronRight, ChevronsUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { DayPicker, type DayButton } from 'react-day-picker'
import { Button } from '../controls'
import { day, periods, releases, today, type Deadline } from './data'
import { Popover } from './parts'

// Days are texts. The calendar needs instants, so both ends use one time zone, whatever the computer has.
const toInstant = (iso: string) => new Date(iso + 'T00:00:00Z')
const toDay = (date: Date) => date.toISOString().slice(0, 10)
const long = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const on = (iso: string) => ({
  release: releases.find((release) => release.day === iso)?.name,
  period: periods.find(({ from, to }) => from <= iso && iso <= to),
})
const label = (iso: string) => {
  const { release, period } = on(iso)
  return [
    long.format(toInstant(iso)).replace(/^(\w+) /, '$1, '),
    iso === today && 'today',
    release && `release ${release}`,
    period?.name,
  ]
    .filter(Boolean)
    .join(', ')
}

/** Reads 15 7, 15/7, 15. 7. and 15 Jul as the nearest such day from today on, and the same with a year. */
function readDay(text: string) {
  const [, date, month, year] =
    /^\s*(\d{1,2})[\s./-]+(\d{1,2}|[a-z]{3,})(?:[\s./-]+(\d{4}|\d{2}))?\.?\s*$/i.exec(text) ?? []
  if (!date) return { problem: 'Write a day and a month, such as 15 Jul.' }
  const names = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')
  const number = /\d/.test(month) ? +month : names.indexOf(month.slice(0, 3).toLowerCase()) + 1
  const first = year ? 2000 + (+year % 100) : +today.slice(0, 4)
  // Without a year a 29 February can be up to eight years away.
  for (let next = first; next <= first + (year ? 0 : 8); next++) {
    const found = new Date(Date.UTC(next, number - 1, +date))
    if (found.getUTCMonth() === number - 1 && (year || toDay(found) >= today)) return { found: toDay(found) }
  }
  return { problem: 'No such day. Write it as 15 Jul.' }
}

/** The dot and the line repeat what the color says. */
function Day({ day: { date }, modifiers, children, ...props }: ComponentProps<typeof DayButton>) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (modifiers.focused) button.current?.focus()
  }, [modifiers.focused])
  const { release, period } = on(toDay(date))
  return (
    <button {...props} ref={button} title={label(toDay(date))}>
      {children}
      {release && <i className="flow-dot" aria-hidden="true" />}
      {period && <i className="flow-stripe" aria-hidden="true" />}
    </button>
  )
}
const components = {
  DayButton: Day,
  Chevron: ({ orientation }: { orientation?: string }) =>
    orientation === 'left' ? <ChevronLeft aria-hidden="true" /> : <ChevronRight aria-hidden="true" />,
}

const spoken = (value?: Deadline) =>
  value && (value.day ? [value.release, day(value.day)].filter(Boolean).join(', ') : 'as soon as possible')

/** One field of a constant size for the whole decision. What it opens shows all ways to answer side by side. */
export function DeadlineField({
  value,
  onChange,
}: {
  value?: Deadline
  onChange: (value: Deadline) => void
}) {
  const panel = useRef<HTMLDivElement>(null)
  const [month, setMonth] = useState(toInstant(today))
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')
  /** The written day that nobody has confirmed. It counts when people go on elsewhere. */
  const written = useRef<string>(undefined)

  function choose(next: Deadline) {
    written.current = undefined
    onChange(next)
    panel.current?.closest<HTMLElement>('[popover]')?.hidePopover()
  }
  function start() {
    setMonth(toInstant(value?.day ?? today))
    setText('')
    setProblem('')
    written.current = undefined
  }

  // The legend names what the six visible weeks show, also in the days of the months around.
  const first = new Date(month)
  first.setUTCDate(1)
  first.setUTCDate(1 - ((first.getUTCDay() + 6) % 7))
  const last = new Date(first)
  last.setUTCDate(last.getUTCDate() + 41)
  const visible = periods.filter(({ from, to }) => from <= toDay(last) && toDay(first) <= to)
  return (
    <Popover
      title="Deadline"
      className="flow-deadline"
      wide
      aria-label={['Deadline', spoken(value)].filter(Boolean).join(', ')}
      focus={`[data-day='${value?.day ?? today}'] button`}
      onOpen={start}
      onClose={(isTakenBack) => !isTakenBack && written.current && onChange({ day: written.current })}
      opener={
        <>
          <CalendarDays aria-hidden="true" />
          {/* A long name is cut, the day never. */}
          <span>{value ? (value.day ? value.release : 'ASAP') : 'Deadline'}</span>
          {value?.day && <span>{day(value.day)}</span>}
        </>
      }
    >
      <div className="flow-dates" ref={panel}>
        <div className="flow-calendar">
          <div className="ng-field">
            <input
              aria-label="Type a date"
              placeholder="Type a date, such as 15 Jul"
              autoComplete="off"
              value={text}
              onChange={(event) => {
                const { found } = readDay(event.target.value)
                written.current = found
                setText(event.target.value)
                setProblem('')
                if (found) setMonth(toInstant(found))
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return
                // Enter here confirms the day, not the form around.
                event.preventDefault()
                const { found, problem } = readDay(text)
                if (found) choose({ day: found })
                else setProblem(problem!)
              }}
            />
            {problem && (
              <span className="flow-date-problem" role="alert">
                {problem}
              </span>
            )}
          </div>
          <DayPicker
            mode="single"
            required
            timeZone="UTC"
            weekStartsOn={1}
            fixedWeeks
            showOutsideDays
            today={toInstant(today)}
            month={month}
            onMonthChange={setMonth}
            selected={value?.day && !value.release ? toInstant(value.day) : undefined}
            onSelect={(date) => choose({ day: toDay(date) })}
            components={components}
            modifiers={{
              release: (date) => !!on(toDay(date)).release,
              period: (date) => !!on(toDay(date)).period,
              weekend: { dayOfWeek: [0, 6] },
              linked: (date) => !!value?.release && toDay(date) === value.day,
            }}
            modifiersClassNames={{
              release: 'flow-day-release',
              period: 'flow-day-period',
              weekend: 'flow-day-weekend',
              linked: 'flow-day-linked',
            }}
            labels={{
              labelDayButton: (date) => label(toDay(date)),
              labelNext: () => 'Next month',
              labelPrevious: () => 'Previous month',
            }}
          />
          <p className="flow-legend">
            {visible.map(({ name, from, to }) => (
              <span key={name}>
                {`${+from.slice(8)}–${day(to)} `}
                {name}
              </span>
            ))}
          </p>
        </div>
        <div className="flow-answers">
          <Button variant="secondary" aria-pressed={!!value && !value.day} onClick={() => choose({})}>
            <ChevronsUp aria-hidden="true" />
            As soon as possible
          </Button>
          <h4>Releases</h4>
          {releases.map((release) => (
            <button
              key={release.name}
              type="button"
              className="flow-option"
              aria-pressed={value?.release === release.name}
              onClick={() => choose({ day: release.day, release: release.name })}
            >
              <i className="flow-dot" aria-hidden="true" />
              <span title={release.name}>{release.name}</span> <span>{day(release.day)}</span>
              {value?.release === release.name && <Check aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </Popover>
  )
}
