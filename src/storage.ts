import type { Store } from './types'

const KEY = 'clear-decks.v1'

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
    return { documents: docs }
  } catch {
    return { documents: [] }
  }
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
