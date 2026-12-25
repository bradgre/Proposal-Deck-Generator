import { useEffect, useState } from 'react'
import { PRODUCT_NAME } from '../brand'
import { emptySection } from '../templates'
import { CLASSIFICATIONS } from '../types'
import type { Classification, DeckDocument, Mode, Output, Section, SectionKind } from '../types'
import { DeckView } from './DeckView'
import { ProposalView } from './ProposalView'
import { SectionCard } from './SectionCard'

type Props = {
  doc: DeckDocument
  mode: Mode
  output: Output
  onMode: (mode: Mode) => void
  onOutput: (output: Output) => void
  onChange: (doc: DeckDocument) => void
  onBack: () => void
}

const ADD_KINDS: { id: SectionKind; label: string }[] = [
  { id: 'narrative', label: 'Story' },
  { id: 'list', label: 'List' },
  { id: 'stats', label: 'Numbers' },
  { id: 'table', label: 'Table' },
  { id: 'chart', label: 'Chart' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'quote', label: 'Quote' },
  { id: 'close', label: 'Close' },
]

export function Workspace({
  doc,
  mode,
  output,
  onMode,
  onOutput,
  onChange,
  onBack,
}: Props) {
  const [exporting, setExporting] = useState<'pptx' | 'pdf' | null>(null)
  const [exportError, setExportError] = useState('')

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && mode === 'preview') onMode('edit')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, onMode])

  async function download(kind: 'pptx' | 'pdf') {
    setExportError('')
    setExporting(kind)
    try {
      const { downloadDocument } = await import('../exportDocument')
      await downloadDocument(doc, output, kind)
    } catch {
      setExportError('Could not create that file. Try again.')
    } finally {
      setExporting(null)
    }
  }

  function patch(partial: Partial<DeckDocument>) {
    onChange({ ...doc, ...partial, updatedAt: Date.now() })
  }

  function updateSection(index: number, section: Section) {
    const sections = doc.sections.slice()
    sections[index] = section
    patch({ sections })
  }

  function moveSection(index: number, direction: -1 | 1) {
    const next = index + direction
    if (next < 0 || next >= doc.sections.length) return
    const sections = doc.sections.slice()
    const [item] = sections.splice(index, 1)
    if (!item) return
    sections.splice(next, 0, item)
    patch({ sections })
  }

  function removeSection(index: number) {
    patch({ sections: doc.sections.filter((_, i) => i !== index) })
  }

  function addSection(kind: SectionKind) {
    if (doc.sections.length >= 12) return
    patch({ sections: [...doc.sections, emptySection(kind)] })
  }

  const preview =
    output === 'deck' ? (
      <DeckView doc={doc} compact={mode === 'edit'} />
    ) : (
      <ProposalView doc={doc} compact={mode === 'edit'} />
    )

  return (
    <div
      className={`workspace mode-${mode} output-${output}`}
      data-testid={mode === 'preview' ? 'preview' : 'editor'}
    >
      <header className="topbar no-print">
        <button type="button" className="text-btn" onClick={onBack}>
          ← Drafts
        </button>
        <p className="topbar-product" data-testid="product-name">
          {PRODUCT_NAME}
        </p>
        <div className="topbar-title">
          <strong>
            {doc.title || 'Untitled'}
            {doc.isSample ? (
              <span className="sample-pill sm">Sample</span>
            ) : null}
          </strong>
          <span data-testid="save-status">
            {doc.isSample
              ? `Sample · ${doc.sampleLabel || 'template'} · saved in this browser`
              : 'Saved in this browser'}
          </span>
        </div>
        <div className="seg" role="group" aria-label="Output">
          <button
            type="button"
            className={output === 'proposal' ? 'on' : ''}
            onClick={() => onOutput('proposal')}
            data-testid="toggle-proposal"
          >
            Proposal
          </button>
          <button
            type="button"
            className={output === 'deck' ? 'on' : ''}
            onClick={() => onOutput('deck')}
            data-testid="toggle-deck"
          >
            Deck
          </button>
        </div>
        <div className="seg" role="group" aria-label="Mode">
          <button
            type="button"
            className={mode === 'edit' ? 'on' : ''}
            onClick={() => onMode('edit')}
            data-testid="mode-edit"
          >
            Edit
          </button>
          <button
            type="button"
            className={mode === 'preview' ? 'on' : ''}
            onClick={() => onMode('preview')}
            data-testid="mode-preview"
          >
            Preview
          </button>
        </div>
        <div className="export-actions">
          <button
            type="button"
            className="ghost"
            onClick={() => void download('pptx')}
            disabled={exporting !== null}
            data-testid="download-pptx"
          >
            {exporting === 'pptx' ? 'Saving…' : 'PowerPoint'}
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => void download('pdf')}
            disabled={exporting !== null}
            data-testid="download-pdf"
          >
            {exporting === 'pdf' ? 'Saving…' : 'PDF'}
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => window.print()}
            data-testid="print"
            disabled={exporting !== null}
          >
            Print
          </button>
          {exportError ? (
            <p className="export-error" role="alert" data-testid="export-error">
              {exportError}
            </p>
          ) : null}
        </div>
      </header>

      {doc.isSample ? (
        <p className="sample-banner no-print" data-testid="sample-banner">
          Sample — started from {doc.sampleLabel || 'a template'}. Labeled so you
          can tell it from your own work. It never leaves this browser.
        </p>
      ) : null}

      {mode === 'edit' ? (
        <div className="workspace-body">
          <div className="editor-col">
            <article className="card meta-card">
              <p className="kicker">Cover</p>
              <label>
                Title
                <input
                  value={doc.title}
                  onChange={(event) => patch({ title: event.target.value })}
                  data-testid="doc-title"
                />
              </label>
              <label>
                Subtitle
                <input
                  value={doc.subtitle}
                  onChange={(event) => patch({ subtitle: event.target.value })}
                />
              </label>
              <div className="split">
                <label>
                  Audience
                  <input
                    value={doc.audience}
                    onChange={(event) => patch({ audience: event.target.value })}
                  />
                </label>
                <label>
                  From
                  <input
                    value={doc.author}
                    onChange={(event) => patch({ author: event.target.value })}
                  />
                </label>
              </div>
              <div className="split">
                <label>
                  Date
                  <input
                    value={doc.date}
                    onChange={(event) => patch({ date: event.target.value })}
                  />
                </label>
                <label>
                  Classification
                  <select
                    value={doc.classification || 'Cisco Confidential'}
                    onChange={(event) =>
                      patch({
                        classification: event.target.value as Classification,
                      })
                    }
                    data-testid="doc-classification"
                  >
                    {CLASSIFICATIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </article>

            {doc.sections.map((section, index) => (
              <SectionCard
                key={section.id}
                section={section}
                index={index}
                total={doc.sections.length}
                onChange={(next) => updateSection(index, next)}
                onMove={(direction) => moveSection(index, direction)}
                onRemove={() => removeSection(index)}
              />
            ))}

            <div className="add-row">
              <span>Add a section</span>
              {ADD_KINDS.map((kind) => (
                <button
                  key={kind.id}
                  type="button"
                  className="ghost"
                  onClick={() => addSection(kind.id)}
                  disabled={doc.sections.length >= 12}
                  data-testid={`add-${kind.id}`}
                >
                  {kind.label}
                </button>
              ))}
            </div>
          </div>
          <aside className="live" aria-label="Live preview">
            {preview}
          </aside>
        </div>
      ) : (
        <div className="preview-stage" data-testid="preview-stage">
          {output === 'deck' ? (
            <DeckView doc={doc} />
          ) : (
            <ProposalView doc={doc} />
          )}
        </div>
      )}

      <div className={`print-root print-${output}`} hidden aria-hidden="true">
        {output === 'deck' ? <DeckView doc={doc} /> : <ProposalView doc={doc} />}
      </div>
    </div>
  )
}
