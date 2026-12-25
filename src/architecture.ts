import { uid } from './ids'
import type {
  ArchitectureBand,
  ArchitectureIconId,
  ArchitectureLayout,
  ArchitectureNode,
  Section,
} from './types'
import { ARCHITECTURE_ICON_IDS } from './types'

export const MAX_ARCH_BANDS = 5
export const MAX_ARCH_NODES = 12

export const ARCHITECTURE_LAYOUTS: { id: ArchitectureLayout; label: string }[] =
  [
    { id: 'layers', label: 'Layers' },
    { id: 'capabilities', label: 'Capabilities' },
    { id: 'icons', label: 'Icon row' },
  ]

export const ARCHITECTURE_ICON_OPTIONS: {
  id: ArchitectureIconId
  label: string
}[] = [
  { id: 'user', label: 'User' },
  { id: 'device', label: 'Device' },
  { id: 'switch', label: 'Switch' },
  { id: 'router', label: 'Router' },
  { id: 'firewall', label: 'Firewall' },
  { id: 'identity', label: 'Identity' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'server', label: 'Server' },
  { id: 'app', label: 'Application' },
  { id: 'endpoint', label: 'Endpoint' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'access', label: 'Secure Access' },
]

const LAYOUTS: ArchitectureLayout[] = ['layers', 'capabilities', 'icons']

export function isArchitectureLayout(
  value: unknown,
): value is ArchitectureLayout {
  return typeof value === 'string' && LAYOUTS.includes(value as ArchitectureLayout)
}

export function isArchitectureIcon(value: unknown): value is ArchitectureIconId {
  return (
    typeof value === 'string' &&
    ARCHITECTURE_ICON_IDS.includes(value as ArchitectureIconId)
  )
}

export function emptyBand(label = ''): ArchitectureBand {
  return { id: uid(), label }
}

export function emptyNode(
  partial: Partial<ArchitectureNode> = {},
): ArchitectureNode {
  return {
    id: uid(),
    icon: 'switch',
    label: '',
    note: '',
    band: '',
    ...partial,
  }
}

/** Slide 7 of the GSSO FY25 architecture sample: Branch / WAN / On-prem DC. */
export function emptyArchitecture(): Pick<
  Section,
  'architectureLayout' | 'architectureBands' | 'architectureNodes'
> {
  const bands = [
    emptyBand('Branch'),
    emptyBand('WAN'),
    emptyBand('On-prem DC'),
  ]
  return {
    architectureLayout: 'layers',
    architectureBands: bands,
    architectureNodes: [
      emptyNode({
        icon: 'user',
        label: 'Employee',
        note: 'Trusted device',
        band: bands[0]?.id ?? '',
      }),
      emptyNode({
        icon: 'switch',
        label: 'Access Switch',
        band: bands[0]?.id ?? '',
      }),
      emptyNode({
        icon: 'router',
        label: 'SD-WAN Router',
        band: bands[0]?.id ?? '',
      }),
      emptyNode({
        icon: 'router',
        label: 'SD-WAN Router',
        band: bands[1]?.id ?? '',
      }),
      emptyNode({
        icon: 'firewall',
        label: 'Secure Firewall',
        note: 'FTD',
        band: bands[2]?.id ?? '',
      }),
      emptyNode({
        icon: 'identity',
        label: 'ISE',
        band: bands[2]?.id ?? '',
      }),
      emptyNode({
        icon: 'app',
        label: 'Private Application',
        band: bands[2]?.id ?? '',
      }),
    ],
  }
}

export function architectureHasContent(
  nodes: ArchitectureNode[] | undefined,
): boolean {
  if (!nodes || nodes.length === 0) return false
  return nodes.some((node) => node.label.trim() || node.note.trim())
}

export function cloneArchitecture(section: {
  architectureBands: ArchitectureBand[]
  architectureNodes: ArchitectureNode[]
}): {
  architectureBands: ArchitectureBand[]
  architectureNodes: ArchitectureNode[]
} {
  const idMap = new Map<string, string>()
  const architectureBands = section.architectureBands.map((band) => {
    const id = uid()
    idMap.set(band.id, id)
    return { ...band, id }
  })
  const architectureNodes = section.architectureNodes.map((node) => ({
    ...node,
    id: uid(),
    band: idMap.get(node.band) ?? node.band,
  }))
  return { architectureBands, architectureNodes }
}

export function normalizeArchitecture(raw: {
  architectureLayout?: unknown
  architectureBands?: unknown
  architectureNodes?: unknown
}): Pick<
  Section,
  'architectureLayout' | 'architectureBands' | 'architectureNodes'
> {
  const architectureLayout = isArchitectureLayout(raw.architectureLayout)
    ? raw.architectureLayout
    : 'layers'
  const architectureBands = Array.isArray(raw.architectureBands)
    ? raw.architectureBands
        .filter((band) => band && typeof band === 'object')
        .slice(0, MAX_ARCH_BANDS)
        .map((band) => ({
          id:
            typeof band.id === 'string' && band.id ? band.id : uid(),
          label: typeof band.label === 'string' ? band.label : '',
        }))
    : []
  const architectureNodes = Array.isArray(raw.architectureNodes)
    ? raw.architectureNodes
        .filter((node) => node && typeof node === 'object')
        .slice(0, MAX_ARCH_NODES)
        .map((node) => ({
          id:
            typeof node.id === 'string' && node.id ? node.id : uid(),
          icon: isArchitectureIcon(node.icon) ? node.icon : 'switch',
          label: typeof node.label === 'string' ? node.label : '',
          note: typeof node.note === 'string' ? node.note : '',
          band: typeof node.band === 'string' ? node.band : '',
        }))
    : []
  return { architectureLayout, architectureBands, architectureNodes }
}

export function nodesForBand(
  nodes: ArchitectureNode[],
  bandId: string,
): ArchitectureNode[] {
  return nodes.filter((node) => node.band === bandId && (node.label.trim() || node.note.trim() || node.icon))
}

export function unassignedNodes(
  nodes: ArchitectureNode[],
  bands: ArchitectureBand[],
): ArchitectureNode[] {
  const ids = new Set(bands.map((band) => band.id))
  return nodes.filter(
    (node) =>
      (node.label.trim() || node.note.trim()) &&
      (!node.band || !ids.has(node.band)),
  )
}
