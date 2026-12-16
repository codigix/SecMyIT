import EmptyState from './EmptyState';
import './table.css';

/**
 * columns: [{ key, header, render?(row), align?, width?, className? }]
 * Rows are clickable when onRowClick is provided.
 */
export default function DataTable({ columns, rows, rowKey = 'id', loading, onRowClick, isSelected, empty }) {
  if (!loading && rows.length === 0) return empty || <EmptyState title="No records" />;

  return (
    <div className={`table-wrap ${loading ? 'table-wrap--loading' : ''}`}>
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} style={{ width: c.width, textAlign: c.align }}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row[rowKey]}
              className={`${onRowClick ? 'is-clickable' : ''} ${isSelected?.(row) ? 'is-selected' : ''}`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((c) => (
                <td key={c.key} style={{ textAlign: c.align }} className={c.className}>
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
