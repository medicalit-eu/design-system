import { useEffect, useState } from 'react'

export interface DeferredAction {
  /** Of the item that goes away. */
  key: string
  /** What will happen to what. */
  message: string
  /** A consequence that people could miss. */
  note?: string
  /** Nobody can return it, so there is more time. */
  isFinal?: boolean
  perform: () => void
}

const most = 3
/** In milliseconds, the same as in deferred.css. */
const closing = 200

/** Actions that happen a few seconds after the press. Until then a person can take them back and nothing has happened. */
export function useDeferred() {
  /** The newest one is the last. */
  const [waiting, setWaiting] = useState<DeferredAction[]>([])
  const [leaving, setLeaving] = useState<string[]>([])

  const undo = (key: string) => setWaiting((all) => all.filter((one) => one.key !== key))
  const finish = ({ key, perform }: DeferredAction) => {
    undo(key)
    setLeaving((all) => [...all, key])
    // An application sends the change here. The item closes its place when the change is saved.
    setTimeout(() => {
      perform()
      setLeaving((all) => all.filter((one) => one !== key))
    }, closing)
  }
  const defer = (action: DeferredAction) => {
    if (waiting.length === most) finish(waiting[0])
    setWaiting((all) => [...all, action])
  }

  const last = waiting.at(-1)?.key
  useEffect(() => {
    if (last === undefined) return
    const takeBack = (event: KeyboardEvent) => {
      const isInText = event.target instanceof Element && event.target.closest('input, textarea')
      if (!isInText && event.key === 'z' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault()
        undo(last)
      }
    }
    addEventListener('keydown', takeBack)
    return () => removeEventListener('keydown', takeBack)
  }, [last])

  return {
    waiting,
    defer,
    undo,
    finish,
    isWaiting: (key: string) => waiting.some((one) => one.key === key),
    /** For the element around the item. Its name has the class `deferred-name`. */
    attributesOf: (key: string) => {
      const isLeaving = leaving.includes(key)
      return {
        'data-deferred': isLeaving || waiting.some((one) => one.key === key) || undefined,
        'data-leaving': isLeaving || undefined,
        inert: isLeaving,
      }
    },
  }
}
