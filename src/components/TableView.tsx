import { columnTotals, formatCell, tableHasContent } from '../table'
import type { TableData } from '../types'

type Props = {
  table: TableData
  caption?: string
}

export function TableView({ table, caption }: Props) {
  if (!tableHasContent(table)) return null
  const totals = columnTotals(table)
  const hasTotals = totals.some((value) => value !== null)

  return (
    <div className="table-wrap">
      <table className="data-table">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th key={column.id} className={`fmt-${column.format}`}>
                {column.header || '—'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => {
            const empty = table.columns.every(
              (column) => !(row.cells[column.id] ?? '').trim(),
            )
            if (empty) return null
            return (
              <tr key={row.id}>
                {table.columns.map((column) => (
                  <td key={column.id} className={`fmt-${column.format}`}>
                    {formatCell(row.cells[column.id] ?? '', column.format)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
        {hasTotals ? (
          <tfoot>
            <tr>
              {table.columns.map((column, index) => (
                <td key={column.id} className={`fmt-${column.format}`}>
                  {index === 0 && column.format === 'text'
                    ? 'Total'
                    : totals[index] !== null
                      ? formatCell(String(totals[index]), column.format)
                      : ''}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  )
}
