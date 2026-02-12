import type { SelectColumn, TableSchema, AggregateFunction } from '../types/sql';

interface SelectBlockProps {
  columns: SelectColumn[];
  tables: TableSchema[];
  distinct: boolean;
  onToggleDistinct: () => void;
  onUpdate: (id: string, updates: Partial<SelectColumn>) => void;
  onRemove: (id: string) => void;
}

const aggregates: (AggregateFunction | '')[] = ['', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX'];

export function SelectBlock({
  columns,
  tables,
  distinct,
  onToggleDistinct,
  onUpdate,
  onRemove,
}: SelectBlockProps) {
  if (columns.length === 0) return null;

  const allColumns = tables.flatMap((t) =>
    t.columns.map((c) => ({ table: t.name, column: c.name }))
  );

  return (
    <div className="query-block select-block">
      <div className="block-header">
        <span className="block-label">SELECT</span>
        <label className="distinct-toggle">
          <input type="checkbox" checked={distinct} onChange={onToggleDistinct} />
          DISTINCT
        </label>
      </div>
      <div className="block-body">
        {columns.map((col) => (
          <div key={col.id} className="block-row">
            <select
              value={col.aggregate ?? ''}
              onChange={(e) =>
                onUpdate(col.id, {
                  aggregate: (e.target.value as AggregateFunction) || undefined,
                })
              }
              className="input-sm"
            >
              {aggregates.map((a) => (
                <option key={a} value={a}>
                  {a || '—'}
                </option>
              ))}
            </select>

            {allColumns.length > 0 ? (
              <select
                value={col.table && col.column ? `${col.table}.${col.column}` : ''}
                onChange={(e) => {
                  const [table, ...rest] = e.target.value.split('.');
                  onUpdate(col.id, { table, column: rest.join('.') });
                }}
              >
                <option value="">-- Column --</option>
                <option value="*">*</option>
                {allColumns.map((c) => (
                  <option key={`${c.table}.${c.column}`} value={`${c.table}.${c.column}`}>
                    {c.table}.{c.column}
                  </option>
                ))}
              </select>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Table"
                  value={col.table ?? ''}
                  onChange={(e) => onUpdate(col.id, { table: e.target.value })}
                  className="input-sm"
                />
                <input
                  type="text"
                  placeholder="Column"
                  value={col.column}
                  onChange={(e) => onUpdate(col.id, { column: e.target.value })}
                />
              </>
            )}

            <input
              type="text"
              placeholder="Alias"
              value={col.alias ?? ''}
              onChange={(e) => onUpdate(col.id, { alias: e.target.value })}
              className="input-sm"
            />

            <button className="btn-remove" onClick={() => onRemove(col.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
