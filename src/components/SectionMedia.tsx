import { architectureHasContent } from '../architecture'
import {
  chartPointsFromSection,
  chartUsesMoney,
  tableHasContent,
} from '../table'
import type { Section } from '../types'
import { ArchitectureView } from './ArchitectureView'
import { DataChart } from './DataChart'
import { TableView } from './TableView'

type Props = {
  section: Section
}

export function SectionMedia({ section }: Props) {
  if (section.kind === 'table' && tableHasContent(section.table)) {
    return <TableView table={section.table} caption={section.title} />
  }
  if (section.kind === 'chart') {
    const points = chartPointsFromSection(section)
    if (points.length === 0) return null
    return (
      <DataChart
        kind={section.chartKind}
        points={points}
        money={chartUsesMoney(section)}
        title={section.title}
      />
    )
  }
  if (
    section.kind === 'architecture' &&
    architectureHasContent(section.architectureNodes)
  ) {
    return <ArchitectureView section={section} />
  }
  return null
}
