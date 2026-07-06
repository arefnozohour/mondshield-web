import type { ReactNode } from "react";

// design-system.md §11. Sticky header, numeric columns text-end font-mono tabular-nums,
// row hover, and a required mobile collapse below `md`. Different screens in the prototype
// render genuinely different mobile card layouts (History vs. Admin worklist), so — rather than
// try to auto-derive one generic card from `columns` — the caller supplies `renderMobileCard`.

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: "start" | "end";
  render: (row: T) => ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  renderMobileCard: (row: T) => ReactNode;
  emptyState?: ReactNode;
}

export function Table<T>({ columns, rows, rowKey, onRowClick, renderMobileCard, emptyState }: TableProps<T>) {
  if (rows.length === 0 && emptyState) {
    return <div className="bg-bg-elev border border-line rounded-lg overflow-hidden">{emptyState}</div>;
  }

  return (
    <div className="bg-bg-elev border border-line rounded-lg overflow-hidden">
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-[15px]">
          <thead className="bg-bg-muted sticky top-0 z-10">
            <tr className="text-fg-muted">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 font-mono text-xs uppercase tracking-[0.12em] font-medium ${
                    col.align === "end" ? "text-right" : "text-left"
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-t border-line hover:bg-bg-muted transition-colors ${
                  onRowClick ? "cursor-pointer" : ""
                }`}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 ${col.align === "end" ? "text-right" : ""}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="md:hidden">
        {rows.map((row) => (
          <div
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`border-b border-line last:border-b-0 px-4 py-3.5 ${onRowClick ? "cursor-pointer" : ""}`}
          >
            {renderMobileCard(row)}
          </div>
        ))}
      </div>
    </div>
  );
}
