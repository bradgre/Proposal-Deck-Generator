import { useEffect, useRef, useState } from 'react'
import {
  clearApiKey,
  loadApiKey,
  replyToChat,
  saveApiKey,
  type ChatTurn,
} from '../chatApi'
import type { DeckDocument } from '../types'

type Bubble =
  | { id: string; role: 'user' | 'assistant'; text: string }
  | { id: string; role: 'deck'; text: string; docId: string }

type Props = {
  onCancel?: () => void
  onCreate: (doc: DeckDocument) => void
  onOpenDeck: (id: string) => void
  embedded?: boolean
}

const GREETING =
  'Tell me who this deck is for and what you want them to decide. I will ask a few questions, then build it.'

export function Chat({ onCancel, onCreate, onOpenDeck, embedded = false }: Props) {
  const [bubbles, setBubbles] = useState<Bubble[]>([
    { id: 'greeting', role: 'assistant', text: GREETING },
  ])
  const [history, setHistory] = useState<ChatTurn[]>([])
  const [draft, setDraft] = useState('')
  const [keyDraft, setKeyDraft] = useState('')
  const [hasKey, setHasKey] = useState(() => loadApiKey().length > 0)
  const [showKey, setShowKey] = useState(() => loadApiKey().length === 0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [bubbles, busy])

  function rememberKey() {
    setError('')
    try {
      saveApiKey(keyDraft)
      setKeyDraft('')
      setHasKey(true)
      setShowKey(false)
      inputRef.current?.focus()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Enter the Grok API key from your xAI account.')
    }
  }

  function forgetKey() {
    clearApiKey()
    setHasKey(false)
    setShowKey(true)
    setKeyDraft('')
  }

  async function send() {
    const text = draft.trim()
    if (!text || busy) return
    if (!loadApiKey()) {
      setShowKey(true)
      setError('Add a Grok API key first. It stays in this browser.')
      return
    }
    setDraft('')
    setError('')
    setBusy(true)
    const userBubble: Bubble = { id: crypto.randomUUID(), role: 'user', text: text.slice(0, 4000) }
    setBubbles((prev) => [...prev, userBubble])
    try {
      const reply = await replyToChat(loadApiKey(), [
        ...history,
        { role: 'user', content: userBubble.text },
      ])
      setHistory(reply.messages)
      const next: Bubble[] = [
        { id: crypto.randomUUID(), role: 'assistant', text: reply.assistant },
      ]
      if (reply.deck) {
        onCreate(reply.deck)
        next.push({
          id: crypto.randomUUID(),
          role: 'deck',
          docId: reply.deck.id,
          text: reply.deck.title,
        })
      }
      setBubbles((prev) => [...prev, ...next])
    } catch (caught) {
      setBubbles((prev) => prev.filter((item) => item.id !== userBubble.id))
      setDraft(userBubble.text)
      const timedOut = caught instanceof Error && caught.name === 'TimeoutError'
      const message = timedOut
        ? 'Grok took too long. Try again.'
        : caught instanceof Error
          ? caught.message
          : 'Could not reach Grok.'
      setError(message === 'Failed to fetch' ? 'Could not reach Grok. Try again.' : message)
    } finally {
      setBusy(false)
    }
  }

  const panel = (
    <>
      <header className="chat-top">
        {onCancel ? (
          <button type="button" className="text-btn" onClick={onCancel}>
            ← All drafts
          </button>
        ) : null}
        <div>
          <p className="eyebrow">Chat</p>
          <h2 className="display">{embedded ? 'Build a deck' : 'Describe the deck.'}</h2>
        </div>
        <button type="button" className="ghost" onClick={() => setShowKey((open) => !open)}>
          {hasKey ? 'API key saved' : 'Add API key'}
        </button>
      </header>

      {showKey ? (
        <form
          className="chat-key"
          onSubmit={(event) => {
            event.preventDefault()
            rememberKey()
          }}
        >
          <label>
            Grok API key
            <input
              type="password"
              name="xai-key"
              autoComplete="off"
              spellCheck={false}
              value={keyDraft}
              onChange={(event) => setKeyDraft(event.target.value)}
              data-testid="chat-key"
            />
          </label>
          <button type="submit" className="primary" data-testid="chat-save-key">
            Save key
          </button>
          {hasKey ? (
            <button type="button" className="text-btn" onClick={forgetKey}>
              Remove key
            </button>
          ) : (
            <p>
              Get a key from{' '}
              <a href="https://console.x.ai/" target="_blank" rel="noopener noreferrer">
                console.x.ai
              </a>
              . It stays in this browser and is sent only to xAI.
            </p>
          )}
        </form>
      ) : null}

      <div className="chat-log" ref={logRef} data-testid="chat-log">
        {bubbles.map((bubble) =>
          bubble.role === 'deck' ? (
            <div key={bubble.id} className="bubble deck">
              <p>Deck ready: {bubble.text}</p>
              <button type="button" className="primary" onClick={() => onOpenDeck(bubble.docId)}>
                Open the deck
              </button>
            </div>
          ) : (
            <p key={bubble.id} className={`bubble ${bubble.role}`}>
              {bubble.text}
            </p>
          ),
        )}
        {busy ? <p className="bubble assistant">Drafting…</p> : null}
      </div>

      {error ? (
        <p className="chat-error" role="alert" data-testid="chat-error">
          {error}
        </p>
      ) : null}

      <form
        className="chat-composer"
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
      >
        <label className="sr-only" htmlFor="chat-input">
          Message
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          rows={2}
          value={draft}
          placeholder="Who is the customer, and what should they decide?"
          data-testid="chat-input"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              void send()
            }
          }}
        />
        <button type="submit" className="primary" disabled={busy || !draft.trim()} data-testid="chat-send">
          Send
        </button>
      </form>
      <p className="chat-note">
        The conversation is sent to xAI so Grok can draft the deck. It is not stored on this website.
      </p>
    </>
  )

  if (embedded) {
    return (
      <section className="chat-embed" data-testid="chat-page">
        {panel}
      </section>
    )
  }

  return (
    <div className="page chat-shell" data-testid="chat-page">
      {panel}
    </div>
  )
}
