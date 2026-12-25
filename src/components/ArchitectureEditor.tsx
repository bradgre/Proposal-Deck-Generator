import {
  ARCHITECTURE_ICON_OPTIONS,
  ARCHITECTURE_LAYOUTS,
  MAX_ARCH_BANDS,
  MAX_ARCH_NODES,
  emptyBand,
  emptyNode,
} from '../architecture'
import type { ArchitectureIconId, ArchitectureNode, Section } from '../types'
import { ArchitectureIcon } from './ArchitectureIcons'

type Props = {
  section: Section
  onChange: (partial: Partial<Section>) => void
}

export function ArchitectureEditor({ section, onChange }: Props) {
  const bands = section.architectureBands
  const nodes = section.architectureNodes
  const layout = section.architectureLayout

  function setNodes(architectureNodes: ArchitectureNode[]) {
    onChange({ architectureNodes })
  }

  function setNode(index: number, partial: Partial<ArchitectureNode>) {
    setNodes(
      nodes.map((node, i) => (i === index ? { ...node, ...partial } : node)),
    )
  }

  function addNode() {
    if (nodes.length >= MAX_ARCH_NODES) return
    const band = layout === 'layers' ? (bands[0]?.id ?? '') : ''
    setNodes([...nodes, emptyNode({ band })])
  }

  function removeNode(index: number) {
    const next = nodes.filter((_, i) => i !== index)
    setNodes(next.length ? next : [emptyNode({ band: bands[0]?.id ?? '' })])
  }

  function setBandLabel(index: number, label: string) {
    onChange({
      architectureBands: bands.map((band, i) =>
        i === index ? { ...band, label } : band,
      ),
    })
  }

  function addBand() {
    if (bands.length >= MAX_ARCH_BANDS) return
    onChange({ architectureBands: [...bands, emptyBand('')] })
  }

  function removeBand(index: number) {
    const removed = bands[index]
    const next = bands.filter((_, i) => i !== index)
    onChange({
      architectureBands: next.length ? next : [emptyBand('Layer')],
      architectureNodes: nodes.map((node) =>
        node.band === removed?.id
          ? { ...node, band: next[0]?.id ?? '' }
          : node,
      ),
    })
  }

  return (
    <div className="arch-editor" data-testid="architecture-editor">
      <fieldset>
        <legend>Layout</legend>
        <div className="seg compact" role="group" aria-label="Architecture layout">
          {ARCHITECTURE_LAYOUTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={layout === item.id ? 'on' : ''}
              onClick={() => onChange({ architectureLayout: item.id })}
              data-testid={`arch-layout-${item.id}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </fieldset>

      {layout === 'layers' ? (
        <fieldset>
          <legend>Layers</legend>
          {bands.map((band, i) => (
            <div className="row-line" key={band.id}>
              <input
                value={band.label}
                placeholder="Branch, WAN, On-prem DC"
                onChange={(event) => setBandLabel(i, event.target.value)}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => removeBand(i)}
                aria-label="Remove layer"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-btn"
            onClick={addBand}
            disabled={bands.length >= MAX_ARCH_BANDS}
          >
            Add a layer
          </button>
        </fieldset>
      ) : null}

      <fieldset>
        <legend>Icons and labels</legend>
        {nodes.map((node, i) => (
          <div
            className={
              layout === 'layers' ? 'arch-node-edit is-layers' : 'arch-node-edit'
            }
            key={node.id}
          >
            <label className="arch-icon-pick">
              <span className="sr-only">Icon</span>
              <ArchitectureIcon id={node.icon} tone="magenta" />
              <select
                value={node.icon}
                onChange={(event) =>
                  setNode(i, {
                    icon: event.target.value as ArchitectureIconId,
                  })
                }
              >
                {ARCHITECTURE_ICON_OPTIONS.map((icon) => (
                  <option key={icon.id} value={icon.id}>
                    {icon.label}
                  </option>
                ))}
              </select>
            </label>
            <input
              value={node.label}
              placeholder="Label"
              onChange={(event) => setNode(i, { label: event.target.value })}
            />
            <input
              value={node.note}
              placeholder="Note"
              onChange={(event) => setNode(i, { note: event.target.value })}
            />
            {layout === 'layers' ? (
              <select
                value={node.band}
                onChange={(event) => setNode(i, { band: event.target.value })}
                aria-label="Layer"
              >
                {bands.map((band) => (
                  <option key={band.id} value={band.id}>
                    {band.label || 'Untitled layer'}
                  </option>
                ))}
              </select>
            ) : null}
            <button
              type="button"
              className="icon-btn"
              onClick={() => removeNode(i)}
              aria-label="Remove icon"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          className="text-btn"
          onClick={addNode}
          disabled={nodes.length >= MAX_ARCH_NODES}
        >
          Add an icon
        </button>
      </fieldset>
    </div>
  )
}
