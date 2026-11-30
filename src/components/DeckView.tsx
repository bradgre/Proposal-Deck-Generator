import { padIndex } from '../format'
import type { DeckDocument, Section } from '../types'
import { CiscoFooter, CiscoLogo } from './CiscoBrand'

type Props = {
  doc: DeckDocument
  compact?: boolean
}

export function DeckView({ doc, compact = false }: Props) {
  const visible = doc.sections.filter(sectionHasContent)
  const total = visible.length + 2

  return (
    <div className={compact ? 'deck is-compact' : 'deck'}>
      <article className="slide slide-cover">
        <div className="slide-orb" aria-hidden="true" />
        <div className="slide-brand">
          <CiscoLogo variant="white" />
        </div>
        <div className="slide-cover-copy">
          <p className="kicker">{doc.date || 'Draft'}</p>
          <h1 className="display">{doc.title || 'Untitled'}</h1>
          {doc.subtitle ? <p className="lede">{doc.subtitle}</p> : null}
        </div>
        <div className="slide-foot">
          <span>{doc.audience || '—'}</span>
          {doc.author ? <span>{doc.author}</span> : null}
        </div>
        <CiscoFooter
          classification={doc.classification || 'Cisco Confidential'}
          page={1}
          total={total}
          variant="white"
        />
      </article>
      {visible.map((section, index) => (
        <DeckSlide
          key={section.id}
          section={section}
          index={index}
          page={index + 2}
          total={total}
          classification={doc.classification || 'Cisco Confidential'}
        />
      ))}
      <article className="slide slide-close">
        <div className="slide-orb" aria-hidden="true" />
        <div className="slide-brand">
          <CiscoLogo variant="white" />
        </div>
        <div className="slide-cover-copy">
          <h2 className="display">Thank you</h2>
          <p className="lede">Questions and next steps</p>
        </div>
        <div className="slide-foot">
          <span>{doc.author || 'Cisco'}</span>
          <span>{doc.audience || ''}</span>
        </div>
        <CiscoFooter
          classification={doc.classification || 'Cisco Confidential'}
          page={total}
          total={total}
          variant="white"
        />
      </article>
    </div>
  )
}

function sectionHasContent(section: Section): boolean {
  const bullets = section.bullets.map((item) => item.trim()).filter(Boolean)
  const stats = section.stats.filter((item) => item.value.trim() || item.label.trim())
  return Boolean(
    section.title.trim() ||
      section.body.trim() ||
      section.quote.trim() ||
      bullets.length ||
      stats.length,
  )
}

function DeckSlide({
  section,
  index,
  page,
  total,
  classification,
}: {
  section: Section
  index: number
  page: number
  total: number
  classification: DeckDocument['classification']
}) {
  const bullets = section.bullets.map((item) => item.trim()).filter(Boolean)
  const stats = section.stats.filter((item) => item.value.trim() || item.label.trim())
  const hasQuote = section.quote.trim().length > 0
  const tone = section.kind === 'quote' ? 'slide-quote' : 'slide-content'

  return (
    <article className={`slide ${tone}`}>
      <div className="slide-brand">
        <CiscoLogo variant="white" />
      </div>
      <header className="slide-top">
        <span>{section.kicker || padIndex(index)}</span>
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
      <CiscoFooter classification={classification} page={page} total={total} />
    </article>
  )
}
