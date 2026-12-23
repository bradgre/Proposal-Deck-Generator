import readXlsxFile from 'read-excel-file/browser'
import {
  documentFromGrids,
  quoteFileIssue,
  parseDelimited,
  type CellInput,
} from './quote'
import type { DeckDocument } from './types'

export async function documentFromQuoteFile(
  file: File,
): Promise<{ document: DeckDocument } | { error: string }> {
  const issue = quoteFileIssue(file)
  if (issue) return { error: issue }
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes.byteLength === 0) return { error: 'That file is empty.' }
  const ext = extension(file.name)
  try {
    if (ext === 'xlsx') {
      if (!isZip(bytes)) return { error: 'That file is not an Excel workbook.' }
      const sheets = await readXlsxFile(file, { trim: true, worker: false })
      const grids = sheets.slice(0, 8).map((sheet) =>
        sheet.data.slice(0, 400).map((row) => row.slice(0, 24).map((value) => value as CellInput)),
      )
      return documentFromGrids(grids, file.name)
    }
    if (bytes.includes(0)) return { error: 'That file is not a CSV quote.' }
    const text = new TextDecoder('utf-8').decode(bytes)
    return documentFromGrids([parseDelimited(text)], file.name)
  } catch {
    return { error: 'Could not read that spreadsheet.' }
  }
}

function extension(name: string): string {
  const base = name.replace(/\0/g, '').split(/[/\\]/).pop() ?? ''
  const parts = base.toLowerCase().split('.')
  return parts[parts.length - 1] ?? ''
}

function isZip(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) &&
    (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08)
  )
}
