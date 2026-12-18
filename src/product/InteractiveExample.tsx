import { useLayoutEffect, useState } from 'react'
import type { PropsWithChildren } from 'react'

// Keep the pre-rendered example readable while its JavaScript loads. A native
// form submission here would reload the guide and discard the user's filter.
export function InteractiveExample({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => setReady(true), [])
  return (
    <fieldset disabled={!ready} style={{ display: 'contents' }}>
      {children}
    </fieldset>
  )
}
