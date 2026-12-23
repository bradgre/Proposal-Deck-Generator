import { PRODUCT_NAME } from '../brand'
import { relativeTime } from '../format'
import { TEMPLATES } from '../templates'
import type { DeckDocument } from '../types'

type Props = {
  documents: DeckDocument[]
  onOpenBrief: () => void
  onOpenQuote: () => void
  onOpenChat: () => void
  onOpenTemplate: (templateId: string) => void
  onOpenDoc: (id: string) => void
  onDeleteDoc: (id: string) => void
}

export function Home({
  documents,
  onOpenBrief,
  onOpenQuote,
  onOpenChat,
  onOpenTemplate,
  onOpenDoc,
  onDeleteDoc,
}: Props) {
  return (
    <div className="page home" data-testid="home">
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow" data-testid="product-name">
            {PRODUCT_NAME} · Cisco Dark
          </p>
          <h1 className="display">
            Write less.
            <br />
            Read better.
          </h1>
          <p className="hero-lede">
            A Cisco Dark proposal and 16:9 slide deck from one short brief.
            Official logo, navy slides, cyan accents, confidential footer.
          </p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="brief-cta"
            onClick={onOpenBrief}
            data-testid="start-brief"
          >
            <span className="kicker">Start here</span>
            <strong className="display">From a brief</strong>
            <p>Title, audience, a few talking points. We turn them into cards.</p>
            <span className="cta-arrow">Continue →</span>
          </button>
          <a
            className="quote-link"
            href="#/quote"
            data-testid="upload-quote"
            onClick={(event) => {
              event.preventDefault()
              onOpenQuote()
            }}
          >
            <span className="kicker">Uploader</span>
            <strong className="display">From a quote</strong>
            <p>Upload a spreadsheet. We put the numbers on the slides.</p>
            <span className="cta-arrow">Upload →</span>
          </a>
          <a
            className="quote-link"
            href="#/chat"
            data-testid="start-chat"
            onClick={(event) => {
              event.preventDefault()
              onOpenChat()
            }}
          >
            <span className="kicker">Chat</span>
            <strong className="display">With an agent</strong>
            <p>Describe the customer and the offer. The chat builds the deck.</p>
            <span className="cta-arrow">Talk →</span>
          </a>
        </div>
      </header>

      <section className="block">
        <div className="block-head">
          <h2>Sample templates</h2>
          <p>Realistic copy, labeled as sample, ready to edit.</p>
        </div>
        <div className="template-grid">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              className={`template-card tone-${template.tone}`}
              onClick={() => onOpenTemplate(template.id)}
              data-testid={`template-${template.id}`}
            >
              <span className="template-num">{template.number}</span>
              <span className="sample-pill">Sample</span>
              <h3 className="display">{template.label}</h3>
              <p>{template.blurb}</p>
              <span className="template-title">{template.document.title}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="block">
        <div className="block-head">
          <h2>Drafts in this browser</h2>
          <p>Saved on this device only. Refresh will not wipe them.</p>
        </div>
        {documents.length === 0 ? (
          <p className="empty">
            Nothing saved yet. Open a sample, start from a brief,{' '}
            <a
              href="#/chat"
              onClick={(event) => {
                event.preventDefault()
                onOpenChat()
              }}
            >
              talk it through
            </a>
            , or{' '}
            <a
              href="#/quote"
              onClick={(event) => {
                event.preventDefault()
                onOpenQuote()
              }}
            >
              upload a quote
            </a>
            .
          </p>
        ) : (
          <ul className="draft-list">
            {documents.map((doc) => (
              <li key={doc.id}>
                <button
                  type="button"
                  className="draft-open"
                  onClick={() => onOpenDoc(doc.id)}
                >
                  <span className="draft-title">
                    {doc.title || 'Untitled'}
                    {doc.isSample ? (
                      <span className="sample-pill sm">Sample</span>
                    ) : null}
                  </span>
                  <span className="draft-meta">
                    {doc.audience || 'No audience'} · {relativeTime(doc.updatedAt)}
                  </span>
                </button>
                <button
                  type="button"
                  className="text-btn danger"
                  onClick={() => onDeleteDoc(doc.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
