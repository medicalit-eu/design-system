import type { ReactNode } from 'react'

export function Example({
  title,
  use,
  keys,
  code,
  children,
}: {
  title: string
  use: string
  keys: string
  code: string
  children: ReactNode
}) {
  return (
    <main className="story-layout">
      <header>
        <span className="story-kicker">NG-SOS / Proposed reference</span>
        <h1>{title}</h1>
        <p>{use}</p>
      </header>
      <section className="story-preview ng-stack" aria-label="Interactive example">
        {children}
      </section>
      <p className="story-guidance">
        <strong>Interaction</strong> {keys}
      </p>
      <details className="story-code">
        <summary>React example</summary>
        <pre>
          <code>{code}</code>
        </pre>
      </details>
      <footer>
        Sample content only. Product and accessibility review pending. <a href="./OFL.txt">Font licenses</a>
      </footer>
    </main>
  )
}
