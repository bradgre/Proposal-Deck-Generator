export type SectionKind =
  | 'narrative'
  | 'list'
  | 'stats'
  | 'quote'
  | 'close'
  | 'table'
  | 'chart'
  | 'architecture'

export type ArchitectureLayout = 'layers' | 'capabilities' | 'icons'

export const ARCHITECTURE_ICON_IDS = [
  'user',
  'device',
  'switch',
  'router',
  'firewall',
  'identity',
  'cloud',
  'server',
  'app',
  'endpoint',
  'analytics',
  'access',
] as const

export type ArchitectureIconId = (typeof ARCHITECTURE_ICON_IDS)[number]

export type ArchitectureBand = {
  id: string
  label: string
}

export type ArchitectureNode = {
  id: string
  icon: ArchitectureIconId
  label: string
  note: string
  band: string
}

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
  architectureLayout: ArchitectureLayout
  architectureBands: ArchitectureBand[]
  architectureNodes: ArchitectureNode[]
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
