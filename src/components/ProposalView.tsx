import { padIndex } from '../format'
import { sectionHasContent } from '../table'
import type { DeckDocument, Section } from '../types'
import { CiscoFooter, CiscoLogo } from './CiscoBrand'
import { SectionMedia } from './SectionMedia'

type Props = {
  doc: DeckDocument
  compact?: boolean
}

export function ProposalView({ doc, compact = false }: Props) {
  return (
    <article className={compact ? 'proposal is-compact' : 'proposal'}>
      <header className="proposal-cover">
        <div className="proposal-brand">
          <CiscoLogo variant="white" />
        </div>
        <p className="kicker">{doc.classification || 'Cisco Confidential'}</p>
        <p className="kicker date-line">{doc.date || 'Draft'}</p>
        <h1 className="display">{doc.title || 'Untitled'}</h1>
        {doc.subtitle ? <p className="lede">{doc.subtitle}</p> : null}
        <div className="cover-meta">
          <div>
            <span>Prepared for</span>
            <strong>{doc.audience || '—'}</strong>
          </div>
          {doc.author ? (
            <div>
              <span>From</span>
              <strong>{doc.author}</strong>
            </div>
          ) : null}
        </div>
      </header>
      {doc.sections.map((section, index) => (
        <ProposalSection key={section.id} section={section} index={index} />
      ))}
      <CiscoFooter
        classification={doc.classification || 'Cisco Confidential'}
        page={1}
      />
    </article>
  )
}

function ProposalSection({
  section,
  index,
}: {
  section: Section
  index: number
}) {
  const bullets = section.bullets.map((item) => item.trim()).filter(Boolean)
  const stats = section.stats.filter((item) => item.value.trim() || item.label.trim())
  const hasQuote = section.quote.trim().length > 0
  const hasBody = section.body.trim().length > 0
  const hasTitle = section.title.trim().length > 0
  if (!sectionHasContent(section)) {
    return null
  }

  return (
    <section className={`proposal-section kind-${section.kind}`}>
      <div className="section-index">{padIndex(index)}</div>
      <div className="section-body">
        {section.kicker ? <p className="kicker">{section.kicker}</p> : null}
        {hasTitle ? <h2 className="display">{section.title}</h2> : null}
        {hasBody ? <p className="body">{section.body}</p> : null}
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
        <SectionMedia section={section} />
      </div>
    </section>
  )
}
