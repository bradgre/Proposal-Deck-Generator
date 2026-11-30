import { formatAxis, parseNumeric } from '../table'
import type { ChartKind, ChartPoint } from '../types'

type Props = {
  points: ChartPoint[]
  kind: ChartKind
  money?: boolean
  title?: string
}

const WIDTH = 640
const HEIGHT = 300
const PAD = { top: 16, right: 12, bottom: 68, left: 54 }

function niceCeil(n: number): number {
  if (n <= 0) return 1
  const exp = 10 ** Math.floor(Math.log10(n))
  const f = n / exp
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10
  return nice * exp
}

function truncate(label: string, max = 16): string {
  const clean = label.trim() || '—'
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trimEnd()}…`
}

export function DataChart({ points, kind, money = false, title }: Props) {
  const values = points.map((point) => parseNumeric(point.value) ?? 0)
  const max = niceCeil(Math.max(0, ...values))
  const plotW = WIDTH - PAD.left - PAD.right
  const plotH = HEIGHT - PAD.top - PAD.bottom
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((part) => part * max)
  const barSlot = points.length ? plotW / points.length : plotW
  const barW = Math.min(56, barSlot * 0.56)

  const coords = points.map((point, index) => {
    const value = values[index] ?? 0
    const x =
      PAD.left +
      barSlot * index +
      barSlot / 2
    const y = PAD.top + plotH - (max === 0 ? 0 : (value / max) * plotH)
    return { ...point, value, x, y }
  })

  const linePath = coords
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ')

  return (
    <figure className="data-chart" data-testid="data-chart">
      {title ? <figcaption className="sr-only">{title}</figcaption> : null}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={title || `${kind} chart`}
      >
        {ticks.map((tick) => {
          const y = PAD.top + plotH - (max === 0 ? 0 : (tick / max) * plotH)
          return (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={y}
                y2={y}
                className="chart-grid"
              />
              <text x={PAD.left - 8} y={y + 4} className="chart-axis" textAnchor="end">
                {formatAxis(tick, money)}
              </text>
            </g>
          )
        })}
        {kind === 'bar'
          ? coords.map((point) => (
              <rect
                key={point.label + point.x}
                x={point.x - barW / 2}
                y={point.y}
                width={barW}
                height={Math.max(0, PAD.top + plotH - point.y)}
                rx={4}
                className="chart-bar"
              />
            ))
          : null}
        {kind === 'line' && coords.length > 0 ? (
          <>
            <path d={linePath} className="chart-line" />
            {coords.map((point) => (
              <circle
                key={point.label + point.x}
                cx={point.x}
                cy={point.y}
                r={5}
                className="chart-dot"
              />
            ))}
          </>
        ) : null}
        {coords.map((point) => (
          <text
            key={`label-${point.label}-${point.x}`}
            x={point.x}
            y={HEIGHT - 22}
            className="chart-label"
            textAnchor="middle"
          >
            {truncate(point.label)}
          </text>
        ))}
      </svg>
    </figure>
  )
}
