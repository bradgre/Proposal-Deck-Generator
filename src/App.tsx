import { useEffect, useState } from 'react'
import { PRODUCT_NAME } from './brand'
import { Brief } from './components/Brief'
import { Chat } from './components/Chat'
import { Home } from './components/Home'
import { QuoteUpload } from './components/QuoteUpload'
import { Workspace } from './components/Workspace'
import { documentFromBrief } from './brief'
import { parseHash, toHash } from './hash'
import { loadStore, saveStore } from './storage'
import { cloneTemplate } from './templates'
import type { DeckDocument, Mode, Output, Screen, Store } from './types'

export default function App() {
  const [store, setStore] = useState<Store>(() => loadStore())
  const [screen, setScreen] = useState<Screen>(() => parseHash())

  useEffect(() => {
    saveStore(store)
  }, [store])

  useEffect(() => {
    function onHash() {
      setScreen(parseHash())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function go(next: Screen) {
    setScreen(next)
    const hash = toHash(next)
    if (location.hash !== hash) location.hash = hash
  }

  function upsert(doc: DeckDocument) {
    setStore((prev) => {
      const exists = prev.documents.some((item) => item.id === doc.id)
      const documents = exists
        ? prev.documents.map((item) => (item.id === doc.id ? doc : item))
        : [doc, ...prev.documents]
      const next = { documents }
      saveStore(next)
      return next
    })
  }

  function openTemplate(templateId: string) {
    const doc = cloneTemplate(templateId)
    if (!doc) return
    upsert(doc)
    go({ name: 'work', id: doc.id, mode: 'edit', output: 'proposal' })
  }

  function openDoc(id: string, mode: Mode = 'edit', output: Output = 'proposal') {
    go({ name: 'work', id, mode, output })
  }

  function deleteDoc(id: string) {
    setStore((prev) => {
      const next = {
        documents: prev.documents.filter((item) => item.id !== id),
      }
      saveStore(next)
      return next
    })
  }

  const active =
    screen.name === 'work'
      ? store.documents.find((item) => item.id === screen.id)
      : undefined

  const previewing = screen.name === 'work' && screen.mode === 'preview'

  return (
    <div className={previewing ? 'app is-preview' : 'app'}>
      <aside className="spine no-print" aria-hidden="true">
        <span data-testid="product-spine">{PRODUCT_NAME}</span>
      </aside>
      {screen.name === 'home' ? (
        <Home
          documents={store.documents}
          onOpenBrief={() => go({ name: 'brief' })}
          onOpenQuote={() => go({ name: 'quote' })}
          onOpenChat={() => go({ name: 'chat' })}
          onCreate={upsert}
          onOpenDeck={(id) => go({ name: 'work', id, mode: 'edit', output: 'deck' })}
          onOpenTemplate={openTemplate}
          onOpenDoc={(id) => openDoc(id)}
          onDeleteDoc={deleteDoc}
        />
      ) : null}
      {screen.name === 'quote' ? (
        <QuoteUpload
          onCancel={() => go({ name: 'home' })}
          onCreate={(doc) => {
            upsert(doc)
            go({ name: 'work', id: doc.id, mode: 'edit', output: 'deck' })
          }}
        />
      ) : null}
      {screen.name === 'chat' ? (
        <Chat
          onCancel={() => go({ name: 'home' })}
          onCreate={upsert}
          onOpenDeck={(id) => go({ name: 'work', id, mode: 'edit', output: 'deck' })}
        />
      ) : null}
      {screen.name === 'brief' ? (
        <Brief
          onCancel={() => go({ name: 'home' })}
          onCreate={(input) => {
            const doc = documentFromBrief(input)
            upsert(doc)
            go({ name: 'work', id: doc.id, mode: 'edit', output: 'proposal' })
          }}
        />
      ) : null}
      {screen.name === 'work' && active ? (
        <Workspace
          doc={active}
          mode={screen.mode}
          output={screen.output}
          onMode={(mode) => go({ ...screen, mode })}
          onOutput={(output) => go({ ...screen, output })}
          onChange={upsert}
          onBack={() => go({ name: 'home' })}
        />
      ) : null}
      {screen.name === 'work' && !active ? (
        <div className="page">
          <p className="empty">That draft is not in this browser.</p>
          <button type="button" className="text-btn" onClick={() => go({ name: 'home' })}>
            ← All drafts
          </button>
        </div>
      ) : null}
    </div>
  )
}
