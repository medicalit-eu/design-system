import { useLayoutEffect, useState } from 'react'

// Disable only the individual controls before hydration. A disabled fieldset
// around a scrollable table can hide the keyboard target from assistive tools.
export function useDemoReady() {
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => setReady(true), [])
  return ready
}
