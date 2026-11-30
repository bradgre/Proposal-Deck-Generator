import {
  chartPointsFromSection,
  chartUsesMoney,
  tableHasContent,
} from '../table'
import type { Section } from '../types'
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
  return null
}
