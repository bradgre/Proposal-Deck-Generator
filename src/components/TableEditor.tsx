import { uid } from '../ids'
import {
  MAX_COLUMNS,
  MAX_ROWS,
  emptyRow,
  formatCell,
  columnTotals,
} from '../table'
import type { ColumnFormat, TableColumn, TableData } from '../types'

const FORMATS: { id: ColumnFormat; label: string }[] = [
  { id: 'text', label: 'Text' },
  { id: 'number', label: 'Number' },
  { id: 'money', label: 'Money' },
]

type Props = {
  table: TableData
  onChange: (table: TableData) => void
}

export function TableEditor({ table, onChange }: Props) {
  const totals = columnTotals(table)
  const hasTotals = totals.some((value) => value !== null)

  function patch(partial: Partial<TableData>) {
    onChange({ ...table, ...partial })
  }

  function setHeader(columnId: string, header: string) {
    patch({
      columns: table.columns.map((column) =>
        column.id === columnId ? { ...column, header } : column,
      ),
    })
  }

  function setFormat(columnId: string, format: ColumnFormat) {
    patch({
      columns: table.columns.map((column) =>
        column.id === columnId ? { ...column, format } : column,
      ),
    })
  }

  function setCell(rowId: string, columnId: string, value: string) {
    patch({
      rows: table.rows.map((row) =>
        row.id === rowId
          ? { ...row, cells: { ...row.cells, [columnId]: value } }
          : row,
      ),
    })
  }

  function formatOnBlur(rowId: string, column: TableColumn, raw: string) {
    if (column.format === 'text' || !raw.trim()) return
    const formatted = formatCell(raw, column.format)
    if (formatted !== raw) setCell(rowId, column.id, formatted)
  }

  function addRow() {
    if (table.rows.length >= MAX_ROWS) return
    patch({ rows: [...table.rows, emptyRow(table.columns)] })
  }

  function removeRow(rowId: string) {
    const rows = table.rows.filter((row) => row.id !== rowId)
    patch({ rows: rows.length ? rows : [emptyRow(table.columns)] })
  }

  function addColumn() {
    if (table.columns.length >= MAX_COLUMNS) return
    const column: TableColumn = {
      id: uid(),
      header: `Column ${table.columns.length + 1}`,
      format: 'text',
    }
    patch({
      columns: [...table.columns, column],
      rows: table.rows.map((row) => ({
        ...row,
        cells: { ...row.cells, [column.id]: '' },
      })),
    })
  }

  function removeColumn(columnId: string) {
    if (table.columns.length <= 1) return
    const columns = table.columns.filter((column) => column.id !== columnId)
    patch({
      columns,
      rows: table.rows.map((row) => {
        const { [columnId]: _removed, ...cells } = row.cells
        return { ...row, cells }
      }),
    })
  }

  return (
    <fieldset className="table-editor" data-testid="table-editor">
      <legend>Table</legend>
      <div className="table-editor-scroll">
        <table>
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column.id}>
                  <div className="table-col-head">
                    <input
                      value={column.header}
                      placeholder="Header"
                      aria-label="Column header"
                      onChange={(event) =>
                        setHeader(column.id, event.target.value)
                      }
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => removeColumn(column.id)}
                      disabled={table.columns.length <= 1}
                      aria-label={`Remove ${column.header || 'column'}`}
                    >
                      ×
                    </button>
                  </div>
                  <select
                    value={column.format}
                    aria-label={`${column.header || 'Column'} format`}
                    onChange={(event) =>
                      setFormat(column.id, event.target.value as ColumnFormat)
                    }
                  >
                    {FORMATS.map((format) => (
                      <option key={format.id} value={format.id}>
                        {format.label}
                      </option>
                    ))}
                  </select>
                </th>
              ))}
              <th className="table-row-action" />
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={row.id}>
                {table.columns.map((column) => (
                  <td key={column.id} className={`fmt-${column.format}`}>
                    <input
                      value={row.cells[column.id] ?? ''}
                      placeholder={
                        column.format === 'money'
                          ? '0.00'
                          : column.format === 'number'
                            ? '0'
                            : ''
                      }
                      inputMode={
                        column.format === 'text' ? 'text' : 'decimal'
                      }
                      aria-label={`${column.header || 'Cell'} row ${rowIndex + 1}`}
                      onChange={(event) =>
                        setCell(row.id, column.id, event.target.value)
                      }
                      onBlur={(event) =>
                        formatOnBlur(row.id, column, event.target.value)
                      }
                    />
                  </td>
                ))}
                <td className="table-row-action">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeRow(row.id)}
                    aria-label={`Remove row ${rowIndex + 1}`}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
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
                <td className="table-row-action" />
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
      <div className="table-editor-actions">
        <button
          type="button"
          className="text-btn"
          onClick={addRow}
          disabled={table.rows.length >= MAX_ROWS}
          data-testid="table-add-row"
        >
          Add a row
        </button>
        <button
          type="button"
          className="text-btn"
          onClick={addColumn}
          disabled={table.columns.length >= MAX_COLUMNS}
          data-testid="table-add-column"
        >
          Add a column
        </button>
      </div>
    </fieldset>
  )
}
