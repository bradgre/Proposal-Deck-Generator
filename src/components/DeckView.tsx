import { padIndex } from '../format'
import type { DeckDocument, Section } from '../types'

type Props = {
  doc: DeckDocument
  compact?: boolean
}

export function DeckView({ doc, compact = false }: Props) {
  return (
    <div className={compact ? 'deck is-compact' : 'deck'}>
      <article className="slide slide-cover">
        <p className="brand-mark">Clear Decks</p>
        <p className="kicker">{doc.date || 'Draft'}</p>
        <h1 className="display">{doc.title || 'Untitled'}</h1>
        {doc.subtitle ? <p className="lede">{doc.subtitle}</p> : null}
        <div className="slide-foot">
          <span>{doc.audience || '—'}</span>
          {doc.author ? <span>{doc.author}</span> : null}
        </div>
      </article>
      {doc.sections.map((section, index) => (
        <DeckSlide
          key={section.id}
          section={section}
          index={index}
          total={doc.sections.length}
        />
      ))}
    </div>
  )
}

function DeckSlide({
  section,
  index,
  total,
}: {
  section: Section
  index: number
  total: number
}) {
  const bullets = section.bullets.map((item) => item.trim()).filter(Boolean)
  const stats = section.stats.filter((item) => item.value.trim() || item.label.trim())
  const hasQuote = section.quote.trim().length > 0
  const hasBody = section.body.trim().length > 0
  const hasTitle = section.title.trim().length > 0
  if (!hasTitle && !hasBody && bullets.length === 0 && stats.length === 0 && !hasQuote) {
    return null
  }
  const tone = section.kind === 'quote' ? 'slide-quote' : 'slide-content'

  return (
    <article className={`slide ${tone}`}>
      <header className="slide-top">
        <span>{section.kicker || padIndex(index)}</span>
        <span>
          {padIndex(index + 1)} / {padIndex(total)}
        </span>
      </header>
      {section.title ? <h2 className="display">{section.title}</h2> : null}
      {section.body ? <p className="body">{section.body}</p> : null}
      {hasQuote ? (
        <blockquote>
          <p>{section.quote}</p>
          {section.attribution ? <cite>{section.attribution}</cite> : null}
        </blockquote>
      ) : null}
      {stats.length > 0 ? (
        <ul className="stat-row">
          {stats.map((stat, i) => (
            <li key={`${stat.label}-${i}`}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {bullets.length > 0 ? (
        <ul className="bullet-list">
          {bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </article>
  )
}
