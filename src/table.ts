import {
  architectureHasContent,
  emptyArchitecture,
  normalizeArchitecture,
} from './architecture'
import { uid } from './ids'
import type {
  ChartKind,
  ChartPoint,
  ChartSource,
  ColumnFormat,
  Section,
  SectionKind,
  TableColumn,
  TableData,
  TableRow,
} from './types'

export const MAX_COLUMNS = 8
export const MAX_ROWS = 16
export const MAX_SERIES = 12

const FORMATS: ColumnFormat[] = ['text', 'number', 'money']
const KINDS: SectionKind[] = [
  'narrative',
  'list',
  'stats',
  'quote',
  'close',
  'table',
  'chart',
  'architecture',
]

export function emptyRow(columns: TableColumn[]): TableRow {
  const cells: Record<string, string> = {}
  for (const column of columns) cells[column.id] = ''
  return { id: uid(), cells }
}

export function emptyTable(): TableData {
  const columns: TableColumn[] = [
    { id: uid(), header: 'Product', format: 'text' },
    { id: uid(), header: 'SKU', format: 'text' },
    { id: uid(), header: 'Qty', format: 'number' },
    { id: uid(), header: 'Unit price', format: 'money' },
    { id: uid(), header: 'Line total', format: 'money' },
  ]
  return { columns, rows: [emptyRow(columns)] }
}

export function emptySeries(): ChartPoint[] {
  return [
    { label: '', value: '' },
    { label: '', value: '' },
    { label: '', value: '' },
  ]
}

export function parseNumeric(raw: string): number | null {
  const cleaned = raw.replace(/[$,\s]/g, '').trim()
  if (!cleaned || cleaned === '-' || cleaned === '.') return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : null
}

export function formatMoney(raw: string): string {
  const n = parseNumeric(raw)
  if (n === null) return raw.trim()
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(n)
}

export function formatNumber(raw: string): string {
  const n = parseNumeric(raw)
  if (n === null) return raw.trim()
  return new Intl.NumberFormat('en-US').format(n)
}

export function formatCell(raw: string, format: ColumnFormat): string {
  const value = raw ?? ''
  if (!value.trim()) return ''
  if (format === 'money') return formatMoney(value)
  if (format === 'number') return formatNumber(value)
  return value
}

export function formatAxis(n: number, asMoney: boolean): string {
  if (n === 0) return asMoney ? '$0' : '0'
  if (asMoney) {
    const abs = Math.abs(n)
    if (abs >= 1_000_000) {
      const m = n / 1_000_000
      return `$${m.toFixed(Number.isInteger(m) ? 0 : 1)}M`
    }
    if (abs >= 1000) {
      const k = n / 1000
      return `$${k.toFixed(Number.isInteger(k) ? 0 : 1)}k`
    }
    return formatMoney(String(n))
  }
  return formatNumber(String(n))
}

export function tableHasContent(table: TableData | undefined): boolean {
  if (!table || table.columns.length === 0) return false
  const header = table.columns.some((column) => column.header.trim())
  const cells = table.rows.some((row) =>
    table.columns.some((column) => (row.cells[column.id] ?? '').trim()),
  )
  return header && cells
}

function columnShouldTotal(column: TableColumn, columns: TableColumn[]): boolean {
  if (column.format !== 'money') return false
  const header = column.header.toLowerCase()
  if (/unit\s*price|price\s*each|each|rate/.test(header)) return false
  if (/total|amount|sum|year|subtotal|investment|cost/.test(header)) return true
  const money = columns.filter((item) => item.format === 'money')
  return money[money.length - 1]?.id === column.id
}

export function columnTotals(table: TableData): (number | null)[] {
  return table.columns.map((column) => {
    if (!columnShouldTotal(column, table.columns)) return null
    let sum = 0
    let any = false
    for (const row of table.rows) {
      const n = parseNumeric(row.cells[column.id] ?? '')
      if (n === null) continue
      sum += n
      any = true
    }
    return any ? sum : null
  })
}

export function cloneTable(table: TableData): {
  table: TableData
  idMap: Map<string, string>
} {
  const idMap = new Map<string, string>()
  const columns = table.columns.map((column) => {
    const id = uid()
    idMap.set(column.id, id)
    return { ...column, id }
  })
  const rows = table.rows.map((row) => {
    const cells: Record<string, string> = {}
    for (const column of table.columns) {
      const nextId = idMap.get(column.id) ?? column.id
      cells[nextId] = row.cells[column.id] ?? ''
    }
    return { id: uid(), cells }
  })
  return { table: { columns, rows }, idMap }
}

export function chartPointsFromTable(
  table: TableData,
  labelColumn: string,
  valueColumn: string,
): ChartPoint[] {
  const labelId =
    table.columns.some((column) => column.id === labelColumn)
      ? labelColumn
      : (table.columns[0]?.id ?? '')
  const valueId =
    table.columns.some((column) => column.id === valueColumn)
      ? valueColumn
      : (table.columns.find((column) => column.format !== 'text')?.id ??
        table.columns[table.columns.length - 1]?.id ??
        '')
  return table.rows
    .map((row) => ({
      label: (row.cells[labelId] ?? '').trim(),
      value: (row.cells[valueId] ?? '').trim(),
    }))
    .filter((point) => point.label || point.value)
}

export function chartPointsFromSection(section: Section): ChartPoint[] {
  if (section.chartSource === 'table') {
    return chartPointsFromTable(
      section.table,
      section.chartLabelColumn,
      section.chartValueColumn,
    )
  }
  return section.chartSeries.filter(
    (point) => point.label.trim() || point.value.trim(),
  )
}

export function chartUsesMoney(section: Section): boolean {
  if (section.chartSource === 'table') {
    const column = section.table.columns.find(
      (item) => item.id === section.chartValueColumn,
    )
    if (column) return column.format === 'money'
  }
  return section.chartSeries.some((point) => /[$]/.test(point.value))
}

export function sectionHasContent(section: Section): boolean {
  const bullets = section.bullets.map((item) => item.trim()).filter(Boolean)
  const stats = section.stats.filter(
    (item) => item.value.trim() || item.label.trim(),
  )
  const table = tableHasContent(section.table)
  const chart = chartPointsFromSection(section).length > 0
  const architecture = architectureHasContent(section.architectureNodes)
  return Boolean(
    section.title.trim() ||
      section.body.trim() ||
      section.quote.trim() ||
      bullets.length ||
      stats.length ||
      (section.kind === 'table' && table) ||
      (section.kind === 'chart' && (chart || table)) ||
      (section.kind === 'architecture' && architecture),
  )
}

function isKind(value: unknown): value is SectionKind {
  return typeof value === 'string' && KINDS.includes(value as SectionKind)
}

function isFormat(value: unknown): value is ColumnFormat {
  return typeof value === 'string' && FORMATS.includes(value as ColumnFormat)
}

function normalizeTable(raw: unknown): TableData {
  if (!raw || typeof raw !== 'object') return emptyTable()
  const candidate = raw as Partial<TableData>
  const columns = Array.isArray(candidate.columns)
    ? candidate.columns
        .filter((column) => column && typeof column === 'object')
        .slice(0, MAX_COLUMNS)
        .map((column) => ({
          id: typeof column.id === 'string' && column.id ? column.id : uid(),
          header: typeof column.header === 'string' ? column.header : '',
          format: isFormat(column.format) ? column.format : 'text',
        }))
    : []
  const safeColumns = columns.length ? columns : emptyTable().columns
  const rows = Array.isArray(candidate.rows)
    ? candidate.rows
        .filter((row) => row && typeof row === 'object')
        .slice(0, MAX_ROWS)
        .map((row) => {
          const cells: Record<string, string> = {}
          const source =
            row.cells && typeof row.cells === 'object' ? row.cells : {}
          for (const column of safeColumns) {
            const value = (source as Record<string, unknown>)[column.id]
            cells[column.id] = typeof value === 'string' ? value : ''
          }
          return {
            id: typeof row.id === 'string' && row.id ? row.id : uid(),
            cells,
          }
        })
    : []
  return {
    columns: safeColumns,
    rows: rows.length ? rows : [emptyRow(safeColumns)],
  }
}

export function normalizeSection(raw: unknown, fallbackId: string): Section {
  const input =
    raw && typeof raw === 'object' ? (raw as Partial<Section>) : {}
  const table = normalizeTable(input.table)
  const series = Array.isArray(input.chartSeries)
    ? input.chartSeries
        .filter((point) => point && typeof point === 'object')
        .slice(0, MAX_SERIES)
        .map((point) => ({
          label: typeof point.label === 'string' ? point.label : '',
          value: typeof point.value === 'string' ? point.value : '',
        }))
    : []
  const labelColumn =
    typeof input.chartLabelColumn === 'string' &&
    table.columns.some((column) => column.id === input.chartLabelColumn)
      ? input.chartLabelColumn
      : (table.columns[0]?.id ?? '')
  const valueColumn =
    typeof input.chartValueColumn === 'string' &&
    table.columns.some((column) => column.id === input.chartValueColumn)
      ? input.chartValueColumn
      : (table.columns.find((column) => column.format !== 'text')?.id ??
        table.columns[table.columns.length - 1]?.id ??
        '')
  return {
    id: typeof input.id === 'string' && input.id ? input.id : fallbackId,
    kind: isKind(input.kind) ? input.kind : 'narrative',
    kicker: typeof input.kicker === 'string' ? input.kicker : '',
    title: typeof input.title === 'string' ? input.title : '',
    body: typeof input.body === 'string' ? input.body : '',
    bullets: Array.isArray(input.bullets)
      ? input.bullets.filter((item): item is string => typeof item === 'string')
      : [],
    stats: Array.isArray(input.stats)
      ? input.stats
          .filter((item) => item && typeof item === 'object')
          .map((item) => ({
            value: typeof item.value === 'string' ? item.value : '',
            label: typeof item.label === 'string' ? item.label : '',
          }))
      : [],
    quote: typeof input.quote === 'string' ? input.quote : '',
    attribution: typeof input.attribution === 'string' ? input.attribution : '',
    table,
    chartKind: input.chartKind === 'line' ? 'line' : 'bar',
    chartSource: input.chartSource === 'table' ? 'table' : 'series',
    chartLabelColumn: labelColumn,
    chartValueColumn: valueColumn,
    chartSeries: series,
    ...normalizeArchitecture(input),
  }
}

export function applyKind(section: Section, kind: SectionKind): Section {
  const next: Section = { ...section, kind }
  if ((kind === 'list' || kind === 'close') && next.bullets.length === 0) {
    next.bullets = ['']
  }
  if (kind === 'stats' && next.stats.length === 0) {
    next.stats = [
      { value: '', label: '' },
      { value: '', label: '' },
    ]
  }
  if (kind === 'table' && !tableHasContent(next.table)) {
    const table = emptyTable()
    next.table = table
    next.chartSource = 'table'
    next.chartLabelColumn = table.columns[0]?.id ?? ''
    next.chartValueColumn =
      table.columns.find((column) => column.format === 'money')?.id ?? ''
  }
  if (kind === 'chart' && next.chartSeries.length === 0) {
    next.chartSeries = emptySeries()
  }
  if (
    kind === 'architecture' &&
    !architectureHasContent(next.architectureNodes)
  ) {
    const seeded = emptyArchitecture()
    next.architectureLayout = seeded.architectureLayout
    next.architectureBands = seeded.architectureBands
    next.architectureNodes = seeded.architectureNodes
  }
  return next
}

export function visualDefaults(): Pick<
  Section,
  | 'table'
  | 'chartKind'
  | 'chartSource'
  | 'chartLabelColumn'
  | 'chartValueColumn'
  | 'chartSeries'
  | 'architectureLayout'
  | 'architectureBands'
  | 'architectureNodes'
> {
  const table = emptyTable()
  return {
    table,
    chartKind: 'bar' satisfies ChartKind,
    chartSource: 'series' satisfies ChartSource,
    chartLabelColumn: table.columns[0]?.id ?? '',
    chartValueColumn:
      table.columns.find((column) => column.format === 'money')?.id ??
      table.columns[table.columns.length - 1]?.id ??
      '',
    chartSeries: [],
    ...emptyArchitecture(),
  }
}

export function makeTable(
  columns: { header: string; format: ColumnFormat }[],
  rows: string[][],
): TableData {
  const cols: TableColumn[] = columns.map((column) => ({
    id: uid(),
    header: column.header,
    format: column.format,
  }))
  return {
    columns: cols,
    rows: rows.map((values) => {
      const cells: Record<string, string> = {}
      cols.forEach((column, index) => {
        cells[column.id] = values[index] ?? ''
      })
      return { id: uid(), cells }
    }),
  }
}
