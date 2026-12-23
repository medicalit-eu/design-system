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

export function SpecimenMap() {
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
}
