import { useState, type FormEvent } from 'react'

type Props = {
  onCancel: () => void
  onCreate: (input: {
    title: string
    audience: string
    author: string
    talkingPoints: string[]
  }) => void
}

export function Brief({ onCancel, onCreate }: Props) {
  const [title, setTitle] = useState('')
  const [audience, setAudience] = useState('')
  const [author, setAuthor] = useState('')
  const [points, setPoints] = useState(
    'What we are asking for\nWhy it matters now\nWhat happens if we wait',
  )

  const canSubmit = title.trim().length > 0 && audience.trim().length > 0

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!canSubmit) return
    onCreate({
      title,
      audience,
      author,
      talkingPoints: points.split('\n'),
    })
  }

  return (
    <div className="page brief" data-testid="brief">
      <button type="button" className="text-btn" onClick={onCancel}>
        ← All drafts
      </button>
      <header className="brief-head">
        <p className="eyebrow">New from a brief</p>
        <h1 className="display">A title, a room, a few points.</h1>
        <p>We will build section cards from each line. Keep them short.</p>
      </header>
      <form className="brief-form" onSubmit={handleSubmit}>
        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Harbor & Co. digital catalog"
            autoFocus
            data-testid="brief-title"
          />
        </label>
        <label>
          Audience
          <input
            value={audience}
            onChange={(event) => setAudience(event.target.value)}
            placeholder="Maya Chen, founder"
            data-testid="brief-audience"
          />
        </label>
        <label>
          From <span className="optional">(optional)</span>
          <input
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="Your name or studio"
          />
        </label>
        <label>
          Talking points
          <textarea
            rows={6}
            value={points}
            onChange={(event) => setPoints(event.target.value)}
            data-testid="brief-points"
          />
          <span className="hint">One idea per line. Three is plenty.</span>
        </label>
        <div className="form-actions">
          <button
            type="submit"
            className="primary"
            disabled={!canSubmit}
            data-testid="brief-create"
          >
            Build the draft
          </button>
        </div>
      </form>
    </div>
  )
}
