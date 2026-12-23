import { uid } from './ids'
import { emptySection } from './templates'
import { makeTable, sectionHasContent } from './table'
import { CLASSIFICATIONS, type Classification, type DeckDocument, type Section, type SectionKind } from './types'

const KINDS: SectionKind[] = ['narrative', 'list', 'stats', 'quote', 'close', 'table', 'chart']

export function documentFromAgent(raw: unknown): DeckDocument {
  const input = objectRecord(raw)
  if (!input) throw new Error('The deck was empty.')
  const title = clip(input.title, 140)
  const sections = sectionsFrom(input.sections)
  if (!title && sections.length === 0) throw new Error('The deck was empty.')
  const now = Date.now()
  const audience = clip(input.audience, 120)
  return {
    id: uid(),
    title: title || 'Untitled',
    subtitle: clip(input.subtitle, 200),
    audience,
    author: clip(input.author, 80),
    date:
      clip(input.date, 40) ||
      new Date(now).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    classification: classificationFrom(input.classification),
    templateId: null,
    isSample: false,
    sampleLabel: '',
    sections:
      sections.length > 0
        ? sections
        : [
            {
              ...emptySection('narrative', 'Opening'),
              title: title || 'Untitled',
              body: 'Add the first thing this room needs to understand.',
            },
          ],
    createdAt: now,
    updatedAt: now,
  }
}

function sectionsFrom(raw: unknown): Section[] {
  if (!Array.isArray(raw)) return []
  const sections: Section[] = []
  for (const item of raw.slice(0, 12)) {
    const section = sectionFrom(item)
    if (section && sectionHasContent(section)) sections.push(section)
  }
  return sections
}

function sectionFrom(raw: unknown): Section | null {
  const item = objectRecord(raw)
  if (!item) return null
  const kind = isKind(item.kind) ? item.kind : 'narrative'
  const base = emptySection(kind, clip(item.kicker, 40))
  const section: Section = {
    ...base,
    title: clip(item.title, 140),
    body: clip(item.body, 800),
    bullets: stringList(item.bullets, 8, 180),
    stats: statsFrom(item.stats),
    quote: clip(item.quote, 400),
    attribution: clip(item.attribution, 80),
  }
  if (kind === 'table') {
    const columns = columnsFrom(item.columns)
    const rows = rowsFrom(item.rows, columns.length)
    if (columns.length > 0 && rows.length > 0) {
      section.table = makeTable(columns, rows)
      section.chartLabelColumn = section.table.columns[0]?.id ?? ''
      section.chartValueColumn =
        section.table.columns.find((column) => column.format === 'money')?.id ??
        section.table.columns[section.table.columns.length - 1]?.id ??
        ''
    }
  }
  if (kind === 'chart') {
    section.chartKind = item.chartKind === 'line' ? 'line' : 'bar'
    section.chartSource = 'series'
    section.chartSeries = pointsFrom(item.chartPoints)
  }
  return section
}

function columnsFrom(raw: unknown): { header: string; format: 'text' | 'number' | 'money' }[] {
  if (!Array.isArray(raw)) return []
  const columns: { header: string; format: 'text' | 'number' | 'money' }[] = []
  for (const item of raw.slice(0, 6)) {
    const column = objectRecord(item)
    if (!column) continue
    const header = clip(column.header, 40)
    if (!header) continue
    const format =
      column.format === 'number' || column.format === 'money' ? column.format : 'text'
    columns.push({ header, format })
  }
  return columns
}

function rowsFrom(raw: unknown, width: number): string[][] {
  if (!Array.isArray(raw) || width === 0) return []
  const rows: string[][] = []
  for (const item of raw.slice(0, 12)) {
    if (!Array.isArray(item)) continue
    const cells = item.slice(0, width).map((cell) => clip(cell, 48))
    while (cells.length < width) cells.push('')
    if (cells.some((cell) => cell.trim())) rows.push(cells)
  }
  return rows
}

function pointsFrom(raw: unknown): { label: string; value: string }[] {
  if (!Array.isArray(raw)) return []
  const points: { label: string; value: string }[] = []
  for (const item of raw.slice(0, 8)) {
    const point = objectRecord(item)
    if (!point) continue
    const label = clip(point.label, 40)
    const value = clip(point.value, 24)
    if (label || value) points.push({ label, value })
  }
  return points
}

function statsFrom(raw: unknown): { value: string; label: string }[] {
  if (!Array.isArray(raw)) return []
  const stats: { value: string; label: string }[] = []
  for (const item of raw.slice(0, 4)) {
    const stat = objectRecord(item)
    if (!stat) continue
    const value = clip(stat.value, 24)
    const label = clip(stat.label, 40)
    if (value || label) stats.push({ value, label })
  }
  return stats
}

function stringList(raw: unknown, max: number, length: number): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .slice(0, max)
    .map((item) => clip(item, length))
    .filter(Boolean)
}

function classificationFrom(raw: unknown): Classification {
  return CLASSIFICATIONS.includes(raw as Classification)
    ? (raw as Classification)
    : 'Cisco Confidential'
}

function isKind(value: unknown): value is SectionKind {
  return typeof value === 'string' && KINDS.includes(value as SectionKind)
}

function objectRecord(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  return raw as Record<string, unknown>
}

function clip(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  let out = ''
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) out += char
  }
  out = out.trim()
  return out.length > max ? out.slice(0, max).trim() : out
}
