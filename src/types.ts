export type SectionKind =
  | 'narrative'
  | 'list'
  | 'stats'
  | 'quote'
  | 'close'
  | 'table'
  | 'chart'

export type Stat = {
  value: string
  label: string
}

export type ColumnFormat = 'text' | 'number' | 'money'

export type TableColumn = {
  id: string
  header: string
  format: ColumnFormat
}

export type TableRow = {
  id: string
  cells: Record<string, string>
}

export type TableData = {
  columns: TableColumn[]
  rows: TableRow[]
}

export type ChartKind = 'bar' | 'line'

export type ChartSource = 'table' | 'series'

export type ChartPoint = {
  label: string
  value: string
}

export type Section = {
  id: string
  kind: SectionKind
  kicker: string
  title: string
  body: string
  bullets: string[]
  stats: Stat[]
  quote: string
  attribution: string
  table: TableData
  chartKind: ChartKind
  chartSource: ChartSource
  chartLabelColumn: string
  chartValueColumn: string
  chartSeries: ChartPoint[]
}

export const CLASSIFICATIONS = [
  'Cisco Confidential',
  'Cisco Highly Confidential',
  'Cisco Public',
] as const

export type Classification = (typeof CLASSIFICATIONS)[number]

export type DeckDocument = {
  id: string
  title: string
  subtitle: string
  audience: string
  author: string
  date: string
  classification: Classification
  templateId: string | null
  isSample: boolean
  sampleLabel: string
  sections: Section[]
  createdAt: number
  updatedAt: number
}

export type Template = {
  id: string
  number: string
  label: string
  blurb: string
  tone: 'paper' | 'pine'
  document: Omit<
    DeckDocument,
    | 'id'
    | 'createdAt'
    | 'updatedAt'
    | 'isSample'
    | 'sampleLabel'
    | 'templateId'
  >
}

export type Store = {
  documents: DeckDocument[]
}

export type Mode = 'edit' | 'preview'
export type Output = 'proposal' | 'deck'

export type Screen =
  | { name: 'home' }
  | { name: 'brief' }
  | { name: 'quote' }
  | { name: 'chat' }
  | { name: 'work'; id: string; mode: Mode; output: Output }
