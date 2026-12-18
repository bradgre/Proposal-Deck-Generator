import { applyKind, MAX_SERIES } from '../table'
import type { ChartKind, ChartSource, ChartPoint, Section, SectionKind } from '../types'
import { ArchitectureEditor } from './ArchitectureEditor'
import { TableEditor } from './TableEditor'

const KINDS: { id: SectionKind; label: string }[] = [
  { id: 'narrative', label: 'Story' },
  { id: 'list', label: 'List' },
  { id: 'stats', label: 'Numbers' },
  { id: 'table', label: 'Table' },
  { id: 'chart', label: 'Chart' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'quote', label: 'Quote' },
  { id: 'close', label: 'Close' },
]

type Props = {
  section: Section
  index: number
  total: number
  onChange: (section: Section) => void
  onMove: (direction: -1 | 1) => void
  onRemove: () => void
}

export function SectionCard({
  section,
  index,
  total,
  onChange,
  onMove,
  onRemove,
}: Props) {
  const showBody = section.kind === 'narrative' || section.kind === 'close'
  const showBullets = section.kind === 'list' || section.kind === 'close'
  const showStats = section.kind === 'stats'
  const showQuote = section.kind === 'quote'
  const showTable = section.kind === 'table' || section.kind === 'chart'
  const showChart = section.kind === 'chart'
  const showArchitecture = section.kind === 'architecture'
  const bodyWarn = section.body.length > 280

  function patch(partial: Partial<Section>) {
    onChange({ ...section, ...partial })
  }

  function setBullet(i: number, value: string) {
    const bullets = section.bullets.slice()
    bullets[i] = value
    patch({ bullets })
  }

  function addBullet() {
    if (section.bullets.length >= 6) return
    patch({ bullets: [...section.bullets, ''] })
  }

  function removeBullet(i: number) {
    const next = section.bullets.filter((_, idx) => idx !== i)
    patch({ bullets: next.length ? next : [''] })
  }

  function setStat(i: number, partial: { value?: string; label?: string }) {
    const stats = section.stats.map((stat, idx) =>
      idx === i ? { ...stat, ...partial } : stat,
    )
    patch({ stats })
  }

  function addStat() {
    if (section.stats.length >= 4) return
    patch({ stats: [...section.stats, { value: '', label: '' }] })
  }

  function removeStat(i: number) {
    const next = section.stats.filter((_, idx) => idx !== i)
    patch({
      stats: next.length ? next : [{ value: '', label: '' }],
    })
  }

  function setSeries(i: number, partial: Partial<ChartPoint>) {
    const chartSeries = section.chartSeries.map((point, idx) =>
      idx === i ? { ...point, ...partial } : point,
    )
    patch({ chartSeries })
  }

  function addSeries() {
    if (section.chartSeries.length >= MAX_SERIES) return
    patch({ chartSeries: [...section.chartSeries, { label: '', value: '' }] })
  }

  function removeSeries(i: number) {
    const next = section.chartSeries.filter((_, idx) => idx !== i)
    patch({ chartSeries: next.length ? next : [{ label: '', value: '' }] })
  }

  return (
    <article className="card" data-testid={`section-${index}`}>
      <header className="card-head">
        <span className="card-num">{String(index + 1).padStart(2, '0')}</span>
        <label className="sr-only" htmlFor={`kind-${section.id}`}>
          Section type
        </label>
        <select
          id={`kind-${section.id}`}
          value={section.kind}
          onChange={(event) =>
            onChange(applyKind(section, event.target.value as SectionKind))
          }
        >
          {KINDS.map((kind) => (
            <option key={kind.id} value={kind.id}>
              {kind.label}
            </option>
          ))}
        </select>
        <div className="card-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Move section up"
          >
            ↑
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Move section down"
          >
            ↓
          </button>
          <button
            type="button"
            className="icon-btn danger"
            onClick={onRemove}
            aria-label="Remove section"
          >
            ×
          </button>
        </div>
      </header>

      <label>
        Kicker
        <input
          value={section.kicker}
          maxLength={40}
          placeholder="A short label"
          onChange={(event) => patch({ kicker: event.target.value })}
        />
      </label>

      {showQuote ? (
        <>
          <label>
            Quote
            <textarea
              rows={3}
              value={section.quote}
              placeholder="One sentence someone else said."
              onChange={(event) => patch({ quote: event.target.value })}
            />
          </label>
          <label>
            Attribution
            <input
              value={section.attribution}
              placeholder="Name, role"
              onChange={(event) => patch({ attribution: event.target.value })}
            />
          </label>
        </>
      ) : (
        <label>
          Title
          <input
            value={section.title}
            placeholder="A few words"
            onChange={(event) => patch({ title: event.target.value })}
          />
        </label>
      )}

      {showBody ? (
        <label>
          Body
          <textarea
            rows={3}
            value={section.body}
            placeholder="One or two sentences. Stop there."
            onChange={(event) => patch({ body: event.target.value })}
          />
          <span className={bodyWarn ? 'hint warn' : 'hint'}>
            {section.body.length} / 280
          </span>
        </label>
      ) : null}

      {showBullets ? (
        <fieldset>
          <legend>Points</legend>
          {section.bullets.map((bullet, i) => (
            <div className="row-line" key={`b-${i}`}>
              <input
                value={bullet}
                placeholder="A short line"
                onChange={(event) => setBullet(i, event.target.value)}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => removeBullet(i)}
                aria-label="Remove point"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-btn"
            onClick={addBullet}
            disabled={section.bullets.length >= 6}
          >
            Add a point
          </button>
        </fieldset>
      ) : null}

      {showStats ? (
        <fieldset>
          <legend>Numbers</legend>
          {section.stats.map((stat, i) => (
            <div className="row-stat" key={`s-${i}`}>
              <input
                value={stat.value}
                placeholder="12"
                onChange={(event) => setStat(i, { value: event.target.value })}
              />
              <input
                value={stat.label}
                placeholder="What it means"
                onChange={(event) => setStat(i, { label: event.target.value })}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => removeStat(i)}
                aria-label="Remove number"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-btn"
            onClick={addStat}
            disabled={section.stats.length >= 4}
          >
            Add a number
          </button>
        </fieldset>
      ) : null}

      {showChart ? (
        <div className="chart-controls">
          <fieldset>
            <legend>Chart</legend>
            <div className="seg compact" role="group" aria-label="Chart type">
              {(['bar', 'line'] as ChartKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className={section.chartKind === kind ? 'on' : ''}
                  onClick={() => patch({ chartKind: kind })}
                >
                  {kind === 'bar' ? 'Bar' : 'Line'}
                </button>
              ))}
            </div>
            <div className="seg compact" role="group" aria-label="Chart data">
              {(['table', 'series'] as ChartSource[]).map((source) => (
                <button
                  key={source}
                  type="button"
                  className={section.chartSource === source ? 'on' : ''}
                  onClick={() => patch({ chartSource: source })}
                >
                  {source === 'table' ? 'From table' : 'Label / value'}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      ) : null}

      {showTable && (section.kind === 'table' || section.chartSource === 'table') ? (
        <>
          <TableEditor
            table={section.table}
            onChange={(table) => {
              const labelStill = table.columns.some(
                (column) => column.id === section.chartLabelColumn,
              )
              const valueStill = table.columns.some(
                (column) => column.id === section.chartValueColumn,
              )
              patch({
                table,
                chartLabelColumn: labelStill
                  ? section.chartLabelColumn
                  : (table.columns[0]?.id ?? ''),
                chartValueColumn: valueStill
                  ? section.chartValueColumn
                  : (table.columns.find((column) => column.format !== 'text')
                      ?.id ??
                    table.columns[table.columns.length - 1]?.id ??
                    ''),
              })
            }}
          />
          {showChart && section.chartSource === 'table' ? (
            <div className="split">
              <label>
                Label column
                <select
                  value={section.chartLabelColumn}
                  onChange={(event) =>
                    patch({ chartLabelColumn: event.target.value })
                  }
                >
                  {section.table.columns.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.header || 'Untitled'}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Value column
                <select
                  value={section.chartValueColumn}
                  onChange={(event) =>
                    patch({ chartValueColumn: event.target.value })
                  }
                >
                  {section.table.columns.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.header || 'Untitled'}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}
        </>
      ) : null}

      {showArchitecture ? (
        <ArchitectureEditor section={section} onChange={patch} />
      ) : null}

      {showChart && section.chartSource === 'series' ? (
        <fieldset>
          <legend>Values</legend>
          {section.chartSeries.map((point, i) => (
            <div className="row-stat" key={`c-${i}`}>
              <input
                value={point.label}
                placeholder="Label"
                onChange={(event) => setSeries(i, { label: event.target.value })}
              />
              <input
                value={point.value}
                placeholder="$12,000"
                inputMode="decimal"
                onChange={(event) => setSeries(i, { value: event.target.value })}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => removeSeries(i)}
                aria-label="Remove value"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-btn"
            onClick={addSeries}
            disabled={section.chartSeries.length >= MAX_SERIES}
          >
            Add a value
          </button>
        </fieldset>
      ) : null}
    </article>
  )
}
