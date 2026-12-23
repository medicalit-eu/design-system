import { memo, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ChevronDown, Layers, Minus, PhoneCall, Plus, X } from 'lucide-react'
import { age } from './portalTime'

export type Exercise = {
  id: string
  date: string
  time: string
  place: string
  channel: string
  phone: string
  name: string
  note: string
  hasVideo: boolean
  x: number
  y: number
}

const roads = [
  'M-60 440 L230 305 L460 310 L780 220 L1060 192',
  'M-40 570 L250 465 L506 470 L786 392 L1050 350',
  'M130 -40 L190 180 L205 310 L255 475 L345 770',
  'M425 -40 L444 200 L470 336 L526 533 L568 760',
  'M645 -30 L615 140 L655 255 L713 412 L810 780',
  'M892 -40 L827 160 L920 755',
  'M-50 183 L225 163 L451 169 L760 66 L1070 70',
  'M-50 700 L270 580 L519 600 L750 551 L1100 517',
]

export const Campus = memo(function Campus() {
  return (
    <svg viewBox="0 0 1000 720" preserveAspectRatio="none" aria-hidden="true">
      <path
        className="portal-park"
        d="M22 215L152 203L183 308L20 383ZM686 260L818 228L849 363L726 385ZM285 488L470 501L493 560L304 552Z"
      />
      <g className="portal-blocks">
        {Array.from({ length: 10 }, (_, row) =>
          Array.from({ length: 12 }, (_, col) => {
            const x = col * 91 + (row % 2) * 11
            const y = row * 84
            if ((col < 2 && row === 3) || (col === 8 && row === 4) || (row === 6 && col === 4)) return null
            return (
              <g key={col} transform={`translate(${x} ${y}) rotate(${col < 3 ? -18 : col < 5 ? 2 : -11})`}>
                <path d="M0 0h60v17H19v31H0z" />
                <rect x="29" y="26" width={col % 3 ? 31 : 21} height={row % 2 ? 31 : 20} />
              </g>
            )
          }),
        )}
      </g>
      <path className="portal-water" d="M310 -50 Q308 220 569 306 T696 770" />
      <g className="portal-roads">
        {['outer', 'inner'].map((layer) =>
          roads.map((path, i) => (
            <path
              key={layer + i}
              d={path}
              className={layer}
              strokeWidth={(i < 3 ? 19 : 12) + (layer === 'outer' ? 3 : 0)}
            />
          )),
        )}
      </g>
    </svg>
  )
})

type MapProps = {
  items: Exercise[]
  selected?: Exercise
  ready?: boolean
  onOpen?: (item: Exercise, trigger: HTMLElement) => void
  hrefFor?: (item: Exercise) => string
  returnPin?: string
}

function Pin() {
  return (
    <svg className="portal-pin" viewBox="0 0 30 42" aria-hidden="true">
      <path fill="currentColor" d="M15 42C12 37 0 24 0 15a15 15 0 1 1 30 0c0 9-12 22-15 27Z" />
      <g fill="none" stroke="var(--ng-surface)" strokeWidth="1.25">
        <circle cx="15" cy="12" r="5" />
        <path d="M15 17v8M12 12a3 3 0 0 1 3-3" />
      </g>
    </svg>
  )
}

// Coordinates are percentages of the campus. Keep the viewport entirely on the local drawing.
function viewport(zoom: number, x: number, y: number) {
  const offset = (center: number) => Math.min(0, Math.max((1 - zoom) * 100, 50 - center * zoom))
  return { zoom, left: offset(x), top: offset(y) }
}

export function PortalMap({ items, selected, onOpen, hrefFor, ready = true, returnPin }: MapProps) {
  const detail = !onOpen
  const [view, setView] = useState(() => {
    if (!detail || !selected) return viewport(1, 50, 50)
    const { x, y } = selected
    // Zoom in further near the edge so the caller starts clear of the controls.
    const edge = Math.min(x, y, 100 - x, 100 - y)
    return viewport(Math.min(4, Math.max(2, Math.ceil(50 / edge))), x, y)
  })
  const { zoom, left, top } = view
  const [previewId, setPreviewId] = useState<string>()
  const preview = items.find((item) => item.id === previewId)
  const timestamp = preview ? `${preview.date}T${preview.time}:00Z` : ''
  const [layers, setLayers] = useState(false)
  const [buildings, setBuildings] = useState(true)
  const [labels, setLabels] = useState(false)
  const [sources, setSources] = useState(false)
  const pin = useRef<HTMLButtonElement>(null)
  const returning = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const layerPicker = useRef<HTMLDivElement>(null)
  const layerButton = useRef<HTMLButtonElement>(null)
  const title = useId()
  const drag = useRef<{ x: number; y: number } | null>(null)

  useLayoutEffect(() => {
    if (returnPin && ready) returning.current?.focus()
  }, [returnPin, ready])

  useLayoutEffect(() => {
    if (previewId) popup.current?.focus({ preventScroll: true })
  }, [previewId])

  // A label click can temporarily blur the input. Dismiss only for an outside target.
  useEffect(() => {
    if (!previewId && !layers) return
    function dismiss(event: Event) {
      if (!(event.target instanceof Node)) return
      if (!popup.current?.contains(event.target)) setPreviewId(undefined)
      if (!layerPicker.current?.contains(event.target)) setLayers(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [previewId, layers])

  function closePreview() {
    setPreviewId(undefined)
    pin.current?.focus({ preventScroll: true })
  }

  function changeZoom(next: number) {
    if (next < 1 || next > 4) return
    const center = zoom === 1 ? selected : undefined
    setView(viewport(next, center?.x ?? (50 - left) / zoom, center?.y ?? (50 - top) / zoom))
  }

  function pan(x: number, y: number) {
    setView(viewport(zoom, (50 - x) / zoom, (50 - y) / zoom))
  }

  return (
    <section
      className="portal-map"
      aria-label="Training map"
      data-detail={detail}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        if (layers) {
          event.preventDefault()
          setLayers(false)
          layerButton.current?.focus()
        } else if (preview) {
          event.preventDefault()
          closePreview()
        }
      }}
    >
      <div className="portal-canvas">
        <div
          className="portal-pan"
          role="group"
          aria-label={zoom > 1 ? 'Pan campus map with arrow keys' : 'Fictional campus'}
          tabIndex={zoom > 1 && ready ? 0 : undefined}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') pan(left + 15, top)
            else if (event.key === 'ArrowRight') pan(left - 15, top)
            else if (event.key === 'ArrowUp') pan(left, top + 15)
            else if (event.key === 'ArrowDown') pan(left, top - 15)
            else return
            event.preventDefault()
          }}
          onPointerDown={(event) => {
            if (!ready || !event.isPrimary || event.button !== 0 || zoom === 1) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = { x: event.clientX, y: event.clientY }
          }}
          onPointerMove={(event) => {
            if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return
            const dx = event.clientX - drag.current.x
            const dy = event.clientY - drag.current.y
            drag.current = { x: event.clientX, y: event.clientY }
            pan(
              left + (dx * 100) / event.currentTarget.clientWidth,
              top + (dy * 100) / event.currentTarget.clientHeight,
            )
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
        >
          <div
            className="portal-plan"
            data-buildings={buildings}
            style={{ width: zoom * 100 + '%', height: zoom * 100 + '%', left: left + '%', top: top + '%' }}
          >
            <Campus />
            {labels && (
              <>
                <span style={{ left: '12%', top: '33%' }}>West park</span>
                <span style={{ left: '53%', top: '23%' }}>Campus</span>
                <span style={{ left: '78%', top: '43%' }}>East court</span>
                <span style={{ left: '43%', top: '72%' }}>Gardens</span>
              </>
            )}
          </div>
        </div>
        {items.map((item) => {
          const x = item.x * zoom + left
          const y = item.y * zoom + top
          if (x < 2 || y < 5 || x > 98 || y > 100) return null
          const position = { left: x + '%', top: y + '%' }
          return onOpen ? (
            <button
              type="button"
              className="portal-marker"
              disabled={!ready}
              key={item.id}
              data-id={item.id}
              ref={item.id === returnPin ? returning : undefined}
              style={position}
              data-current={item.id === previewId}
              aria-expanded={item.id === previewId}
              aria-haspopup="dialog"
              title={item.place}
              aria-label={`Preview ${item.id} at ${item.place}`}
              onClick={(event) => {
                pin.current = event.currentTarget
                setPreviewId(item.id)
              }}
            >
              <Pin />
            </button>
          ) : (
            <span
              className="portal-marker portal-caller-pin"
              key={item.id}
              style={position}
              role="img"
              aria-label={`Caller at ${item.place}${sources ? ', from web app' : ''}`}
            >
              <i style={{ width: 22 * zoom, height: 22 * zoom }} />
              <svg viewBox="0 0 36 66" aria-hidden="true">
                <path fill="currentColor" d="M13 34a17 17 0 1 1 10 0L18 64Z" />
              </svg>
              <PhoneCall aria-hidden="true" />
              {sources && <span>From web app</span>}
            </span>
          )
        })}
        {preview && onOpen && (
          <div className="portal-map-preview" ref={popup} role="dialog" aria-labelledby={title} tabIndex={-1}>
            <strong id={title}>
              <Pin />
              {preview.name || preview.phone}
            </strong>
            <button type="button" aria-label="Close preview" onClick={closePreview}>
              <X />
            </button>
            <small>update time</small>
            <time dateTime={timestamp}>{age(Date.parse(timestamp))}</time>
            <a
              href={hrefFor?.(preview) ?? '#' + preview.id}
              onClick={(event) => {
                if (
                  event.defaultPrevented ||
                  event.button !== 0 ||
                  event.altKey ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey
                )
                  return
                event.preventDefault()
                setPreviewId(undefined)
                onOpen(preview, event.currentTarget)
              }}
            >
              Go to incident
            </a>
          </div>
        )}
        <div className="portal-map-controls">
          {detail && (
            <button
              className="portal-sources"
              type="button"
              role="switch"
              aria-checked={sources}
              disabled={!ready}
              onClick={() => setSources(!sources)}
            >
              <span aria-hidden="true" /> Location sources
            </button>
          )}
          <div className="portal-map-layers" ref={layerPicker}>
            <button
              ref={layerButton}
              type="button"
              aria-label="Map layers"
              aria-expanded={layers}
              disabled={!ready}
              onClick={() => setLayers(!layers)}
            >
              <Layers />
              {detail && <ChevronDown />}
            </button>
            {layers && (
              <div role="group" aria-label="Map layers">
                <label>
                  <input
                    type="checkbox"
                    checked={buildings}
                    onChange={(event) => setBuildings(event.target.checked)}
                  />
                  Buildings
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={labels}
                    onChange={(event) => setLabels(event.target.checked)}
                  />
                  Place names
                </label>
              </div>
            )}
          </div>
          <div className="portal-zoom">
            <button
              type="button"
              disabled={!ready}
              aria-disabled={zoom === 4}
              aria-label="Zoom in"
              onClick={() => changeZoom(zoom + 1)}
            >
              <Plus />
            </button>
            <button
              type="button"
              disabled={!ready}
              aria-disabled={zoom === 1}
              aria-label="Zoom out"
              onClick={() => changeZoom(zoom - 1)}
            >
              <Minus />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
