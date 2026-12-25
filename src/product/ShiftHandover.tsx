import { useId, useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  MessageSquareText,
  Save,
  TriangleAlert,
} from 'lucide-react'
import { Badge, Button } from './controls'

const staff = ['Jana Malá', 'Filip Novák', 'Marek Černý']
const checks = [
  ['Workstation', 'Console and headset tested'],
  ['Shift log', 'All entries up to date'],
  ['Open items', 'Next steps assigned'],
  ['Handover', 'Incoming colleague briefed'],
]
const initial = {
  site: 'Brno · A2',
  date: '2027-03-10',
  shift: '07:00 – 19:00',
  outgoing: staff[0],
  incoming: staff[1],
  topic: 'Equipment',
  due: '20:30',
  note: 'The spare headset for station A2 is in the equipment room. Please confirm receipt in the shift log.',
  checked: [true, true, true, false],
}

// Fictional data stays in this instance while reviewers switch views and palettes.
export function ShiftHandover() {
  const id = useId()
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [feedback, setFeedback] = useState<'idle' | 'invalid' | 'saved' | 'restored'>('idle')
  const count = draft.checked.filter(Boolean).length
  const complete = count === checks.length
  const attempted = feedback === 'invalid'
  const errors: Partial<Record<Exclude<keyof typeof draft, 'checked'> | 'checks', string | false>> = {
    date: !draft.date && 'Choose a shift date.',
    incoming: draft.incoming === draft.outgoing && 'Choose a different colleague.',
    due: !draft.due && 'Enter a follow-up time.',
    note: !draft.note.trim() && 'Describe the next step.',
    checks: !complete && 'Confirm the remaining checks before saving.',
  }
  function update(change: Partial<typeof draft>) {
    setDraft({ ...draft, ...change })
    if (!attempted) setFeedback('idle')
  }
  function field(key: Exclude<keyof typeof draft, 'checked'>, label: string, options?: string[]) {
    const error = attempted && errors[key]
    const props = {
      id: id + key,
      name: key,
      required: true,
      value: draft[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        update({ [key]: event.target.value }),
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? id + key + '-error' : undefined,
    }
    return (
      <div className="ng-field">
        <label htmlFor={props.id}>{label}</label>
        {options ? (
          <>
            <select {...props}>
              {options.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" />
          </>
        ) : key === 'note' ? (
          <textarea {...props} rows={3} />
        ) : (
          <input {...props} type={key === 'date' ? 'date' : 'time'} />
        )}
        {error && (
          <span id={props['aria-describedby']} role="alert">
            {error}
          </span>
        )}
      </div>
    )
  }
  return (
    <form
      className="ng-handover"
      noValidate
      aria-label="Shift handover"
      onSubmit={(event) => {
        event.preventDefault()
        const first = Object.entries(errors).find(([, error]) => error)?.[0]
        if (first) {
          setFeedback('invalid')
          const target = first === 'checks' ? 'check' + draft.checked.indexOf(false) : first
          document.getElementById(id + target)?.focus()
          return
        }
        setSaved(draft)
        setFeedback('saved')
      }}
    >
      <div className="ng-log">
        <div>
          <fieldset>
            <legend>
              <Clock3 aria-hidden="true" />
              Shift details
            </legend>
            <div className="ng-fields">
              {field('site', 'Station', ['Brno · A2', 'Brno · A3', 'Praha · B1'])}
              {field('date', 'Shift date')}
              {field('shift', 'Shift hours', ['07:00 – 19:00', '19:00 – 07:00'])}
            </div>
            <div className="ng-fields">
              {field('outgoing', 'Handing over', staff)}
              {field('incoming', 'Taking over', staff)}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              <MessageSquareText aria-hidden="true" />
              Follow-up for the next shift
            </legend>
            <div className="ng-fields">
              {field('topic', 'Topic', ['Equipment', 'Scheduling', 'Team briefing'])}
              {field('due', 'Follow up at')}
            </div>
            {field('note', 'Note for the next colleague')}
          </fieldset>
        </div>
        <fieldset className="ng-checks">
          <legend>
            <ClipboardCheck aria-hidden="true" />
            Handover checklist
          </legend>
          <div className="ng-progress" role="status">
            <Badge tone={complete ? 'success' : 'warning'}>
              {complete ? <CheckCircle2 aria-hidden="true" /> : <Clock3 aria-hidden="true" />}
              {complete ? 'Complete' : 'Pending'}
            </Badge>
            <span>
              {count} / {checks.length}
            </span>
          </div>
          {checks.map(([name, detail], i) => (
            <label key={name}>
              <input
                type="checkbox"
                id={id + 'check' + i}
                required
                checked={draft.checked[i]}
                aria-invalid={(attempted && !draft.checked[i]) || undefined}
                aria-describedby={attempted && !draft.checked[i] ? id + 'checks' : undefined}
                onChange={() => update({ checked: draft.checked.map((v, j) => (i === j ? !v : v)) })}
              />
              <span>
                {name}
                <span>{detail}</span>
              </span>
            </label>
          ))}
          {attempted && errors.checks && (
            <div className="ng-result" role="alert" id={id + 'checks'}>
              <TriangleAlert aria-hidden="true" />
              {errors.checks}
            </div>
          )}
        </fieldset>
      </div>
      <div className="ng-actions">
        <span role="status" className="ng-result">
          {feedback === 'saved' ? (
            <>
              <CheckCircle2 aria-hidden="true" />
              Saved in this example.
            </>
          ) : feedback === 'restored' ? (
            'Changes reverted.'
          ) : (
            'All fields are required.'
          )}
        </span>
        <Button
          variant="secondary"
          disabled={draft === saved}
          onClick={() => {
            setDraft(saved)
            setFeedback('restored')
          }}
        >
          Revert changes
        </Button>
        <Button type="submit">
          <Save aria-hidden="true" />
          Save handover
        </Button>
      </div>
    </form>
  )
}
