import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../controls'
import type { DeferredAction, useDeferred } from './useDeferred'
import './deferred.css'

/** In seconds. */
const usual = 6
const final = 10

/** Says what will happen and when. The time stops while somebody is at a notice. */
export function DeferredNotices({ waiting, undo, finish }: ReturnType<typeof useDeferred>) {
  const [isHeld, setIsHeld] = useState(false)
  const isShown = waiting.length > 0
  // A notice that goes away under the pointer or with the focus tells nobody.
  if (isHeld && !isShown) setIsHeld(false)
  return (
    <div
      className="deferred-notices"
      aria-live="polite"
      role={isShown ? 'region' : undefined}
      aria-label={isShown ? 'Waiting actions' : undefined}
      onPointerEnter={({ pointerType }) => setIsHeld(pointerType !== 'touch')}
      onPointerLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
    >
      {waiting.map((action) => (
        <Notice
          key={action.key}
          action={action}
          isHeld={isHeld}
          onUndo={() => undo(action.key)}
          onEnd={() => finish(action)}
        />
      ))}
    </div>
  )
}

interface NoticeProps {
  action: DeferredAction
  isHeld: boolean
  onUndo: () => void
  onEnd: () => void
}

function Notice({ action: { message, note, isFinal }, isHeld, onUndo, onEnd }: NoticeProps) {
  const total = isFinal ? final : usual
  const [left, setLeft] = useState(total)
  useEffect(() => {
    if (isHeld) return
    const timer = setTimeout(() => (left > 1 ? setLeft(left - 1) : onEnd()), 1000)
    return () => clearTimeout(timer)
    // Another notice must not start the second again.
  }, [isHeld, left])
  return (
    <div className="deferred-notice" data-final={isFinal}>
      <span className="deferred-time" aria-hidden="true">
        <svg viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="16" />
          <circle
            cx="18"
            cy="18"
            r="16"
            pathLength={100}
            style={{ animationDuration: `${total}s`, animationPlayState: isHeld ? 'paused' : 'running' }}
          />
        </svg>
        {left}
      </span>
      <div>
        <p>{message}</p>
        {note && <p className="ng-note">{note}</p>}
        <p className="deferred-spoken">{`It happens in ${total} seconds. Ctrl+Z takes it back.`}</p>
      </div>
      <span className="deferred-answers">
        <Button variant="secondary" title="Undo (Ctrl+Z)" onClick={onUndo}>
          Undo
        </Button>
        <button
          type="button"
          className="deferred-now"
          aria-label="Do it now"
          title="Do it now"
          onClick={onEnd}
        >
          <Check aria-hidden="true" />
        </button>
      </span>
    </div>
  )
}
