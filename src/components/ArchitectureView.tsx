import {
  architectureHasContent,
  nodesForBand,
  unassignedNodes,
} from '../architecture'
import type { Section } from '../types'
import { ArchitectureIcon } from './ArchitectureIcons'

type Props = {
  section: Section
}

export function ArchitectureView({ section }: Props) {
  const nodes = section.architectureNodes.filter(
    (node) => node.label.trim() || node.note.trim(),
  )
  if (!architectureHasContent(nodes)) return null

  const layout = section.architectureLayout
  const className = `arch arch-${layout}`

  if (layout === 'layers') {
    const bands = section.architectureBands.filter((band) => band.label.trim())
    const extras = unassignedNodes(nodes, bands)
    const rows = [
      ...bands.map((band) => ({
        id: band.id,
        label: band.label,
        nodes: nodesForBand(nodes, band.id),
      })),
      ...(extras.length
        ? [{ id: 'unassigned', label: 'Other', nodes: extras }]
        : []),
    ].filter((row) => row.nodes.length > 0 || row.label.trim())

    return (
      <div className={className} data-testid="architecture-view" data-layout="layers">
        {rows.map((row) => (
          <div className="arch-band" key={row.id}>
            <p className="arch-band-label">{row.label}</p>
            <ul className="arch-nodes">
              {row.nodes.map((node) => (
                <ArchNode key={node.id} node={node} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    )
  }

  if (layout === 'capabilities') {
    return (
      <div
        className={className}
        data-testid="architecture-view"
        data-layout="capabilities"
      >
        {nodes.map((node) => (
          <div className="arch-tile" key={node.id}>
            <ArchitectureIcon id={node.icon} label={node.label} />
            <div className="arch-tile-copy">
              <strong>{node.label}</strong>
              {node.note.trim() ? <span>{node.note}</span> : null}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className={className} data-testid="architecture-view" data-layout="icons">
      <ul className="arch-icon-row">
        {nodes.map((node) => (
          <li key={node.id}>
            <ArchitectureIcon id={node.icon} label={node.label} />
            <strong>{node.label}</strong>
            {node.note.trim() ? <span>{node.note}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ArchNode({
  node,
}: {
  node: Section['architectureNodes'][number]
}) {
  return (
    <li className="arch-node">
      <ArchitectureIcon id={node.icon} label={node.label} />
      <strong>{node.label}</strong>
      {node.note.trim() ? <span>{node.note}</span> : null}
    </li>
  )
}
