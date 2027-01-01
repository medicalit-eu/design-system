import { FileText, Trash2, Undo2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { AppearanceSwitches, useAppearance } from './AppearanceSwitches'
import { Button } from './controls'
import { DeferredNotices } from './deferred/DeferredNotices'
import { useDeferred } from './deferred/useDeferred'
import { useDemoReady } from './useDemoReady'
import './controls.css'
import './appearance.css'
import './flow.css'

const sample = [
  { name: 'Field guide' },
  { name: 'Team briefing' },
  { name: 'Workshop notes' },
  { name: 'Meeting plan' },
  { name: 'Old plan', isFinal: true },
]

/** A list whose removals can be taken back before anything has happened. */
export function DeferredActions() {
  const ready = useDemoReady()
  const appearance = useAppearance()
  const deferred = useDeferred()
  const [attachments, setAttachments] = useState(sample)
  const heading = useRef<HTMLHeadingElement>(null)

  const remove = ({ name, isFinal }: (typeof sample)[number]) =>
    deferred.defer({
      key: name,
      message: `${name} will be ${isFinal ? 'deleted permanently' : 'removed'}.`,
      note: isFinal ? 'Nobody can return it.' : undefined,
      isFinal,
      perform: () => {
        setAttachments((all) => all.filter((one) => one.name !== name))
        // The button that had the focus is gone.
        if (document.activeElement === document.body) heading.current?.focus()
      },
    })

  return (
    <div className="ng-flow">
      <div className="flow-settings" role="group" aria-label="Appearance of the sample">
        <AppearanceSwitches {...appearance} ready={ready} />
      </div>
      <div className="deferred-app" {...appearance.attributes}>
        <div className="deferred-head">
          <h2 ref={heading} tabIndex={-1}>
            Attachments
          </h2>
          <Button
            variant="secondary"
            disabled={!ready || attachments.length === sample.length}
            onClick={() => setAttachments(sample)}
          >
            Start again
          </Button>
        </div>
        <ul className="deferred-rows">
          {attachments.map((item) => {
            const { name, isFinal } = item
            const isWaiting = deferred.isWaiting(name)
            const action = isFinal ? `Delete ${name} permanently` : `Remove ${name}`
            const label = isWaiting ? `Undo: ${action}` : action
            const Icon = isWaiting ? Undo2 : isFinal ? Trash2 : X
            return (
              <li key={name} {...deferred.attributesOf(name)}>
                <div>
                  <FileText aria-hidden="true" />
                  <span className="deferred-name">{name}</span>
                  <button
                    type="button"
                    className="flow-icon"
                    aria-label={label}
                    title={label}
                    disabled={!ready}
                    onClick={() => (isWaiting ? deferred.undo(name) : remove(item))}
                  >
                    <Icon aria-hidden="true" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
        <DeferredNotices {...deferred} />
      </div>
    </div>
  )
}
