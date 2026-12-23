import { useState } from 'react'
import { documentFromQuoteFile } from '../spreadsheet'
import type { DeckDocument } from '../types'

type Props = {
  onCancel: () => void
  onCreate: (doc: DeckDocument) => void
}

export function QuoteUpload({ onCancel, onCreate }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onFile(file: File | undefined) {
    if (!file || busy) return
    setBusy(true)
    setError(null)
    try {
      const result = await documentFromQuoteFile(file)
      if ('error' in result) {
        setError(result.error)
        return
      }
      onCreate(result.document)
    } catch {
      setError('Could not read that spreadsheet.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page brief" data-testid="quote-upload">
      <button type="button" className="text-btn" onClick={onCancel}>
        ← All drafts
      </button>
      <header className="brief-head">
        <p className="eyebrow">New from a quote</p>
        <h1 className="display">Upload a spreadsheet.</h1>
        <p>
          We read the line items and put the numbers on the slides. CSV, TSV, or
          Excel .xlsx. Nothing is sent to a server.
        </p>
      </header>
      <form
        className="brief-form"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="file-field">
          Quote spreadsheet
          <input
            type="file"
            accept=".csv,.tsv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            data-testid="quote-file"
            disabled={busy}
            onChange={(event) => {
              const input = event.currentTarget
              const file = input.files?.[0]
              input.value = ''
              void onFile(file)
            }}
          />
          <span className="hint">
            A header row such as Product, SKU, Qty, Unit price, and Line total.
            Customer and quote number above that row are picked up too. Up to 2 MB.
          </span>
        </label>
        {error ? (
          <p className="hint warn quote-error" data-testid="quote-error" role="alert">
            {error}
          </p>
        ) : null}
        {busy ? <p className="hint">Reading the spreadsheet…</p> : null}
      </form>
    </div>
  )
}
