export type SectionKind = 'narrative' | 'list' | 'stats' | 'quote' | 'close'

export type Stat = {
  value: string
  label: string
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
  | { name: 'work'; id: string; mode: Mode; output: Output }
