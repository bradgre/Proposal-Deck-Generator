import type { Section, SectionKind } from '../types'

const KINDS: { id: SectionKind; label: string }[] = [
  { id: 'narrative', label: 'Story' },
  { id: 'list', label: 'List' },
  { id: 'stats', label: 'Numbers' },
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
            patch({ kind: event.target.value as SectionKind })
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
    </article>
  )
}
