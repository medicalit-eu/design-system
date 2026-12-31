import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

/** The two choices of a person. Put the attributes on the root of the application. */
export function useAppearance() {
  const [dark, setDark] = useState(false)
  const [compact, setCompact] = useState(true)
  const attributes = {
    'data-ng-density': compact ? 'compact' : 'regular',
    'data-ng-theme': dark ? 'dark' : 'light',
  }
  return { dark, setDark, compact, setCompact, attributes }
}

export function AppearanceSwitches({
  dark,
  setDark,
  compact,
  setCompact,
  ready,
}: Omit<ReturnType<typeof useAppearance>, 'attributes'> & { ready: boolean }) {
  return (
    <>
      <button
        className="ng-density"
        type="button"
        role="switch"
        aria-checked={compact}
        disabled={!ready}
        onClick={() => setCompact(!compact)}
      >
        <span aria-hidden="true" />
        Compact view
      </button>
      <button type="button" disabled={!ready} onClick={() => setDark(!dark)}>
        {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        {dark ? 'Light mode' : 'Dark mode'}
      </button>
    </>
  )
}
