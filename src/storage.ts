import { normalizeSection } from './table'
import { uid } from './ids'
import type { Classification, DeckDocument, Store } from './types'

const KEY = 'clear-decks.v2'

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { documents: [] }
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || !('documents' in parsed)) {
      return { documents: [] }
    }
    const docs = (parsed as Store).documents
    if (!Array.isArray(docs)) return { documents: [] }
    return { documents: docs.map(normalizeDocument) }
  } catch {
    return { documents: [] }
  }
}

function normalizeDocument(doc: DeckDocument): DeckDocument {
  const allowed: Classification[] = [
    'Cisco Confidential',
    'Cisco Highly Confidential',
    'Cisco Public',
  ]
  const classification = allowed.includes(doc.classification)
    ? doc.classification
    : 'Cisco Confidential'
  const sections = Array.isArray(doc.sections)
    ? doc.sections.map((section) => normalizeSection(section, uid()))
    : []
  return { ...doc, classification, sections }
}

export function saveStore(store: Store): void {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ documents: store.documents, savedAt: Date.now() }),
    )
  } catch {
    // Quota or private mode — editing still works for this session.
  }
}
