import { emptySection } from './templates'
import { formatMoney, formatNumber, makeTable, parseNumeric } from './table'
import { uid } from './ids'
import type { ColumnFormat, DeckDocument, Section } from './types'

export const MAX_QUOTE_BYTES = 2 * 1024 * 1024
export const MAX_QUOTE_LINES = 120
export const LINES_PER_SLIDE = 12

const ALLOWED_EXTENSIONS = new Set(['csv', 'tsv', 'xlsx'])
const BANNED_PARTS = new Set([
  'exe',
  'js',
  'mjs',
  'html',
  'htm',
  'svg',
  'php',
  'zip',
  'xlsm',
  'xml',
  'dll',
  'bat',
  'cmd',
  'sh',
])

const ROLES = ['product', 'sku', 'qty', 'discount', 'unit', 'total'] as const
type Role = (typeof ROLES)[number]

const ROLE_HEADER: Record<Role, string> = {
  product: 'Product',
  sku: 'SKU',
  qty: 'Qty',
  discount: 'Discount',
  unit: 'Unit price',
  total: 'Line total',
}

const ROLE_FORMAT: Record<Role, ColumnFormat> = {
  product: 'text',
  sku: 'text',
  qty: 'number',
  discount: 'text',
  unit: 'money',
  total: 'money',
}

type Meta = {
  title: string
  audience: string
  author: string
  date: string
  quoteNumber: string
}

export type CellInput = string | number | boolean | Date | null | undefined

type QuoteDraft = {
  title: string
  titleFromFile: boolean
  subtitle: string
  audience: string
  author: string
  date: string
  quoteNumber: string
  columns: { header: string; format: ColumnFormat; role: Role }[]
  lines: string[][]
  total: number | null
  units: number | null
  averageDiscount: number | null
  truncated: boolean
}

export function quoteFileIssue(file: { name: string; size: number }): string | null {
  if (file.size <= 0) return 'That file is empty.'
  if (file.size > MAX_QUOTE_BYTES) return 'That spreadsheet is larger than 2 MB.'
  const base = basename(file.name)
  if (!base || base.length > 180 || base.startsWith('.')) {
    return 'Use a .csv, .tsv, or .xlsx quote.'
  }
  const parts = base.toLowerCase().split('.')
  if (parts.length < 2) return 'Use a .csv, .tsv, or .xlsx quote.'
  const ext = parts[parts.length - 1] ?? ''
  if (!ALLOWED_EXTENSIONS.has(ext)) return 'Use a .csv, .tsv, or .xlsx quote.'
  if (parts.slice(0, -1).some((part) => BANNED_PARTS.has(part))) {
    return 'Use a .csv, .tsv, or .xlsx quote.'
  }
  return null
}

export function parseDelimited(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, '')
  const delimiter = detectDelimiter(source)
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i]
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"'
          i += 1
        } else {
          quoted = false
        }
      } else {
        cell += char ?? ''
      }
      continue
    }
    if (char === '"') {
      quoted = true
    } else if (char === delimiter) {
      row.push(cell)
      cell = ''
    } else if (char === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else if (char !== '\r') {
      cell += char ?? ''
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  return rows.filter((line) => line.some((value) => value.trim()))
}

export function documentFromGrids(
  grids: CellInput[][][],
  sourceName: string,
): { document: DeckDocument } | { error: string } {
  let best: QuoteDraft | null = null
  const spareMeta: Meta[] = []
  let error =
    'No quote lines found. Include a header such as Product, SKU, Qty, and Unit price.'
  for (const grid of grids.slice(0, 8)) {
    const found = interpretGrid(grid, sourceName)
    if ('error' in found) {
      error = found.error
      spareMeta.push(peekMeta(grid))
      continue
    }
    if (!best || found.quote.lines.length > best.lines.length) best = found.quote
  }
  if (!best) return { error }
  return { document: documentFromQuote(applySpareMeta(best, spareMeta)) }
}

function documentFromQuote(quote: QuoteDraft): DeckDocument {
  const now = Date.now()
  const sections: Section[] = [
    narrativeSection(quote),
    statsSection(quote),
    ...tableSections(quote),
  ]
  const chart = chartSection(quote)
  if (chart) sections.push(chart)
  sections.push(closeSection())
  return {
    id: uid(),
    title: quote.title,
    subtitle: quote.subtitle,
    audience: quote.audience,
    author: quote.author,
    date: quote.date,
    classification: 'Cisco Confidential',
    templateId: null,
    isSample: false,
    sampleLabel: '',
    sections,
    createdAt: now,
    updatedAt: now,
  }
}

function interpretGrid(
  grid: CellInput[][],
  sourceName: string,
): { quote: QuoteDraft } | { error: string } {
  const rows = grid
    .slice(0, 400)
    .map((row) => (Array.isArray(row) ? row.slice(0, 24) : []))
  const headerIndex = findHeader(rows)
  if (headerIndex === null) return fallbackGrid(rows, sourceName)
  const picked = pickColumns(rows[headerIndex] ?? [])
  if (!picked) {
    return {
      error:
        'No quote lines found. Include a header such as Product, SKU, Qty, and Unit price.',
    }
  }
  const meta = metaBefore(rows, headerIndex)
  const mapped = mapLines(rows.slice(headerIndex + 1), picked)
  if (mapped.lines.length === 0) {
    return {
      error:
        'The header was there, but no priced lines followed it. Add one row per product.',
    }
  }
  return { quote: draftFrom(sourceName, meta, picked, mapped) }
}

function fallbackGrid(
  rows: CellInput[][],
  sourceName: string,
): { quote: QuoteDraft } | { error: string } {
  const meta = peekMeta(rows)
  const lines: string[][] = []
  for (const row of rows) {
    const cells = row.map((value) => cleanCell(value))
    const filled = cells.map((value) => value.trim()).filter(Boolean)
    if (filled.length < 2) continue
    if (metaKey(filled[0] ?? '')) continue
    const label = filled[0] ?? ''
    const amount = filled[filled.length - 1] ?? ''
    if (!label || parseNumeric(amount) === null) continue
    if (isTotalLabel(label)) continue
    lines.push([label, amount])
  }
  if (lines.length === 0) {
    return {
      error:
        'No quote lines found. Include a header such as Product, SKU, Qty, and Unit price.',
    }
  }
  const picked: { index: number; role: Role }[] = [
    { index: 0, role: 'product' },
    { index: 1, role: 'total' },
  ]
  const kept = lines.slice(0, MAX_QUOTE_LINES)
  return {
    quote: draftFrom(sourceName, meta, picked, {
      lines: kept,
      truncated: lines.length > MAX_QUOTE_LINES,
    }),
  }
}

function draftFrom(
  sourceName: string,
  meta: Meta,
  picked: { index: number; role: Role }[],
  mapped: { lines: string[][]; truncated: boolean },
): QuoteDraft {
  const columns = picked.map((column) => ({
    header: ROLE_HEADER[column.role],
    format: ROLE_FORMAT[column.role],
    role: column.role,
  }))
  const amounts = mapped.lines.map((line) => lineAmount(line, columns))
  const totalValues = amounts.filter((value): value is number => value !== null)
  const qtyIndex = columns.findIndex((column) => column.role === 'qty')
  const discountIndex = columns.findIndex((column) => column.role === 'discount')
  let units = 0
  let unitCount = 0
  if (qtyIndex >= 0) {
    for (const line of mapped.lines) {
      const qty = parseNumeric(line[qtyIndex] ?? '')
      if (qty === null) continue
      units += qty
      unitCount += 1
    }
  }
  const discounts: number[] = []
  if (discountIndex >= 0) {
    for (const line of mapped.lines) {
      const pct = parsePercent(line[discountIndex] ?? '')
      if (pct !== null) discounts.push(pct)
    }
  }
  const fileTitle = titleFromFilename(sourceName)
  const title =
    meta.title ||
    (meta.audience ? clip(`${meta.audience} quote`, 80) : '') ||
    fileTitle ||
    'Quote'
  const date =
    meta.date ||
    new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  return {
    title,
    titleFromFile: !meta.title && !meta.audience,
    subtitle: meta.quoteNumber ? `Quote ${meta.quoteNumber}` : '',
    audience: meta.audience,
    author: meta.author,
    date,
    quoteNumber: meta.quoteNumber,
    columns,
    lines: mapped.lines,
    total: totalValues.length ? totalValues.reduce((sum, value) => sum + value, 0) : null,
    units: unitCount ? units : null,
    averageDiscount: discounts.length
      ? discounts.reduce((sum, value) => sum + value, 0) / discounts.length
      : null,
    truncated: mapped.truncated,
  }
}

function applySpareMeta(quote: QuoteDraft, metas: Meta[]): QuoteDraft {
  const next = { ...quote }
  for (const meta of metas) {
    if (!next.audience && meta.audience) next.audience = meta.audience
    if (!next.author && meta.author) next.author = meta.author
    if (!next.quoteNumber && meta.quoteNumber) {
      next.quoteNumber = meta.quoteNumber
      next.subtitle = `Quote ${meta.quoteNumber}`
    }
    if (next.titleFromFile && meta.title) {
      next.title = meta.title
      next.titleFromFile = false
    }
    if (next.titleFromFile && meta.audience) {
      next.title = clip(`${meta.audience} quote`, 80)
      next.titleFromFile = false
      if (!next.audience) next.audience = meta.audience
    }
  }
  return next
}

function narrativeSection(quote: QuoteDraft): Section {
  const who = quote.audience ? ` for ${quote.audience}` : ''
  const id = quote.quoteNumber ? ` ${quote.quoteNumber}` : ''
  let body = `Line items${id} were read from the spreadsheet${who}.`
  if (quote.truncated) {
    body += ` Only the first ${MAX_QUOTE_LINES} lines are on the slides.`
  }
  body += ' Edit any figure before you send it.'
  return {
    ...emptySection('narrative', 'Quote'),
    title: quote.quoteNumber ? `Quote ${quote.quoteNumber}` : 'Numbers from the spreadsheet',
    body,
  }
}

function statsSection(quote: QuoteDraft): Section {
  const stats: { value: string; label: string }[] = []
  if (quote.total !== null) {
    stats.push({ value: formatMoney(String(quote.total)), label: 'Quote total' })
  }
  stats.push({
    value: formatNumber(String(quote.lines.length)),
    label: quote.lines.length === 1 ? 'Line item' : 'Line items',
  })
  if (quote.averageDiscount !== null) {
    const rounded = Math.round(quote.averageDiscount * 10) / 10
    stats.push({ value: `${rounded}%`, label: 'Avg. discount' })
  } else if (quote.units !== null) {
    stats.push({ value: formatNumber(String(quote.units)), label: 'Units' })
  }
  return {
    ...emptySection('stats', 'Investment'),
    title: 'What the spreadsheet adds up to.',
    stats,
  }
}

function tableSections(quote: QuoteDraft): Section[] {
  const sections: Section[] = []
  const columns = quote.columns.map((column) => ({
    header: column.header,
    format: column.format,
  }))
  for (let start = 0; start < quote.lines.length; start += LINES_PER_SLIDE) {
    const chunk = quote.lines.slice(start, start + LINES_PER_SLIDE)
    const table = makeTable(columns, chunk)
    const money =
      table.columns.find((column) => column.format === 'money')?.id ?? ''
    sections.push({
      ...emptySection('table', 'Price'),
      title: start === 0 ? 'Line items from the quote.' : 'Line items, continued.',
      table,
      chartSource: 'table',
      chartLabelColumn: table.columns[0]?.id ?? '',
      chartValueColumn: money,
    })
  }
  return sections
}

function chartSection(quote: QuoteDraft): Section | null {
  const product = quote.columns.findIndex((column) => column.role === 'product')
  const sku = quote.columns.findIndex((column) => column.role === 'sku')
  const ranked = quote.lines
    .map((line) => ({
      label: (line[product] || line[sku] || '').trim(),
      amount: lineAmount(line, quote.columns),
    }))
    .filter((item) => item.label && item.amount !== null && item.amount !== 0)
    .sort((a, b) => Math.abs(b.amount ?? 0) - Math.abs(a.amount ?? 0))
    .slice(0, 8)
  if (ranked.length < 2) return null
  return {
    ...emptySection('chart', 'Mix'),
    title: 'Where the quote lands.',
    chartKind: 'bar',
    chartSource: 'series',
    chartSeries: ranked.map((item) => ({
      label: clip(item.label, 48),
      value: formatMoney(String(item.amount)),
    })),
  }
}

function closeSection(): Section {
  return {
    ...emptySection('close', 'Next'),
    title: 'Confirm the numbers, then send the deck.',
    body: 'The spreadsheet is the source. The slides are what the room will read.',
    bullets: [
      'Check quantities against the spreadsheet.',
      'Set a review date.',
      'Print or save the deck as PDF.',
    ],
  }
}

function mapLines(
  rows: CellInput[][],
  picked: { index: number; role: Role }[],
): { lines: string[][]; truncated: boolean } {
  const lines: string[][] = []
  let truncated = false
  for (const row of rows) {
    const values = picked.map((column) => cellFor(row[column.index], column.role))
    if (values.some((value) => isTotalLabel(value))) continue
    const hasMeasure = picked.some(
      (column) => column.role === 'qty' || column.role === 'unit' || column.role === 'total',
    )
    const numeric = picked.some((column, index) => {
      if (column.role !== 'qty' && column.role !== 'unit' && column.role !== 'total') {
        return false
      }
      return parseNumeric(values[index] ?? '') !== null
    })
    const hasText = values.some((value) => value.trim())
    if (!hasText) continue
    if (hasMeasure && !numeric) continue
    if (lines.length >= MAX_QUOTE_LINES) {
      truncated = true
      break
    }
    lines.push(values)
  }
  return { lines, truncated }
}

function lineAmount(
  line: string[],
  columns: { role: Role }[],
): number | null {
  const totalIndex = columns.findIndex((column) => column.role === 'total')
  const unitIndex = columns.findIndex((column) => column.role === 'unit')
  const qtyIndex = columns.findIndex((column) => column.role === 'qty')
  if (totalIndex >= 0) {
    const total = parseNumeric(line[totalIndex] ?? '')
    if (total !== null) return total
  }
  if (unitIndex >= 0 && qtyIndex >= 0) {
    const unit = parseNumeric(line[unitIndex] ?? '')
    const qty = parseNumeric(line[qtyIndex] ?? '')
    if (unit !== null && qty !== null) return unit * qty
  }
  if (unitIndex >= 0) return parseNumeric(line[unitIndex] ?? '')
  return null
}

function findHeader(rows: CellInput[][]): number | null {
  let bestIndex: number | null = null
  let bestCount = 0
  let bestScore = 0
  const limit = Math.min(rows.length, 40)
  for (let index = 0; index < limit; index += 1) {
    const picked = pickColumns(rows[index] ?? [])
    if (!picked) continue
    const count = new Set(picked.map((column) => column.role)).size
    const score = picked.reduce((sum, column) => sum + column.score, 0)
    if (count > bestCount || (count === bestCount && score > bestScore)) {
      bestIndex = index
      bestCount = count
      bestScore = score
    }
  }
  return bestIndex
}

function pickColumns(
  row: CellInput[],
): { index: number; role: Role; score: number }[] | null {
  const best = new Map<Role, { index: number; score: number }>()
  row.forEach((value, index) => {
    const found = classify(cleanCell(value))
    if (!found) return
    const current = best.get(found.role)
    if (!current || found.score > current.score) {
      best.set(found.role, { index, score: found.score })
    }
  })
  const numeric = ROLES.some(
    (role) =>
      (role === 'qty' || role === 'unit' || role === 'total' || role === 'discount') &&
      best.has(role),
  )
  if (best.size < 2 || !numeric) return null
  return ROLES.flatMap((role) => {
    const column = best.get(role)
    return column ? [{ index: column.index, role, score: column.score }] : []
  })
}

function classify(header: string): { role: Role; score: number } | null {
  const name = normHeader(header)
  if (!name || /^line( number| no)?$/.test(name)) return null
  const total = totalScore(name)
  if (total) return { role: 'total', score: total }
  const unit = unitScore(name)
  if (unit) return { role: 'unit', score: unit }
  if (/^(sku|part( number| no)?|pid|product id|item( number| no)?|cisco part)$/.test(name)) {
    return { role: 'sku', score: 3 }
  }
  if (/^(description|item description|product description)$/.test(name)) {
    return { role: 'product', score: 5 }
  }
  if (/^(product|product name)$/.test(name)) return { role: 'product', score: 4 }
  if (/^(name|item|item name)$/.test(name)) return { role: 'product', score: 2 }
  if (/^(qty|quantity|qty ordered|units)$/.test(name)) return { role: 'qty', score: 3 }
  if (/^(discount|disc)$/.test(name)) return { role: 'discount', score: 3 }
  return null
}

function totalScore(header: string): number {
  if (/^(extended net|ext net|line total|line amount)$/.test(header)) return 5
  if (/^(extended price|ext price|amount)$/.test(header)) return 4
  if (/^(extended list|ext list)$/.test(header)) return 2
  if (header === 'total') return 1
  return 0
}

function unitScore(header: string): number {
  if (/^(unit net|net price|sell price|net unit)$/.test(header)) return 5
  if (/^(unit price|price each|unit cost)$/.test(header)) return 4
  if (/^(list price|unit list|list)$/.test(header)) return 2
  if (header === 'price') return 1
  return 0
}

function metaBefore(rows: CellInput[][], headerIndex: number): Meta {
  return peekMeta(rows.slice(0, headerIndex))
}

function peekMeta(rows: CellInput[][]): Meta {
  const meta: Meta = { title: '', audience: '', author: '', date: '', quoteNumber: '' }
  for (const row of rows.slice(0, 40)) {
    const pair = metaPair(row)
    if (!pair) continue
    if (pair.role === 'audience' && !meta.audience) meta.audience = pair.value
    if (pair.role === 'title' && !meta.title) meta.title = clip(pair.value, 80)
    if (pair.role === 'author' && !meta.author) meta.author = pair.value
    if (pair.role === 'date' && !meta.date) meta.date = pair.value
    if (pair.role === 'number' && !meta.quoteNumber) meta.quoteNumber = pair.value
  }
  return meta
}

function metaPair(
  row: CellInput[],
): { role: keyof Omit<Meta, 'quoteNumber'> | 'number'; value: string } | null {
  const cells = row.map((value) => cleanCell(value))
  const filled = cells.filter((value) => value.trim())
  if (filled.length === 1) {
    const split = splitKey(filled[0] ?? '')
    if (!split) return null
    const role = metaKey(split.key)
    return role ? { role, value: split.value } : null
  }
  if (filled.length === 2) {
    const role = metaKey(filled[0] ?? '')
    return role ? { role, value: clip(filled[1] ?? '', 120) } : null
  }
  return null
}

function metaKey(
  label: string,
): 'title' | 'audience' | 'author' | 'date' | 'number' | null {
  const name = normHeader(label)
  if (/^(customer|bill to|sold to|end customer|account name|prepared for|client|audience)$/.test(name)) {
    return 'audience'
  }
  if (/^(quote name|opportunity|deal name|proposal|project)$/.test(name)) return 'title'
  if (/^(prepared by|account manager|sales rep|owner|from|author)$/.test(name)) {
    return 'author'
  }
  if (/^(date|quote date|created|valid until|valid through)$/.test(name)) return 'date'
  if (/^(quote|quote number|quote no|quote id|estimate|estimate number)$/.test(name)) {
    return 'number'
  }
  return null
}

function splitKey(value: string): { key: string; value: string } | null {
  const index = value.indexOf(':')
  if (index <= 0) return null
  const key = value.slice(0, index).trim()
  const rest = value.slice(index + 1).trim()
  if (!key || !rest) return null
  return { key, value: clip(rest, 120) }
}

function cellFor(value: CellInput, role: Role): string {
  if (role === 'discount') return discountText(value)
  return cleanCell(value)
}

function discountText(value: CellInput): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const pct = Math.abs(value) <= 1 ? value * 100 : value
    return `${trimNumber(pct)}%`
  }
  const text = cleanCell(value)
  if (!text || text.includes('%')) return text
  const parsed = parseNumeric(text)
  if (parsed === null) return text
  const pct = Math.abs(parsed) <= 1 ? parsed * 100 : parsed
  return `${trimNumber(pct)}%`
}

function parsePercent(raw: string): number | null {
  const parsed = parseNumeric(raw.replace(/%/g, ''))
  if (parsed === null) return null
  return Math.abs(parsed) <= 1 && !raw.includes('%') ? parsed * 100 : parsed
}

export function cleanCell(value: CellInput): string {
  if (value == null) return ''
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return ''
    return value.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return ''
    if (Number.isInteger(value)) return String(value)
    return String(trimNumber(value))
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  let text = ''
  for (const char of String(value)) {
    const code = char.charCodeAt(0)
    if (code >= 32 && code !== 127) text += char
  }
  text = text.replace(/\s+/g, ' ').trim()
  if (/^#(REF|VALUE|DIV\/0|NAME|N\/A|NULL|NUM)!?$/.test(text)) return ''
  return clip(text, 200)
}

function trimNumber(value: number): number {
  return Math.round(value * 100) / 100
}

function isTotalLabel(value: string): boolean {
  const name = normHeader(value)
  return /^(sub ?total|grand total|quote total|total|amount due)$/.test(name)
}

function normHeader(value: string): string {
  return value
    .toLowerCase()
    .replace(/[%#.]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

function titleFromFilename(name: string): string {
  const base = basename(name).replace(/\.(csv|tsv|xlsx)$/i, '')
  return clip(base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim(), 80)
}

function basename(name: string): string {
  const cleaned = name.replace(/\0/g, '')
  const base = cleaned.split(/[/\\]/).pop() ?? ''
  try {
    return decodeURIComponent(base)
  } catch {
    return base
  }
}

function clip(value: string, max: number): string {
  const clean = value.trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trimEnd()}…`
}

function detectDelimiter(text: string): ',' | '\t' {
  const sample = text.slice(0, 4000)
  let commas = 0
  let tabs = 0
  let quoted = false
  for (let i = 0; i < sample.length; i += 1) {
    const char = sample[i]
    if (char === '"') quoted = !quoted
    if (quoted) continue
    if (char === '\n') break
    if (char === ',') commas += 1
    if (char === '\t') tabs += 1
  }
  return tabs > commas ? '\t' : ','
}
