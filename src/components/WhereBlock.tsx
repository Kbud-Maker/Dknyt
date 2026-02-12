import type { WhereClause, WhereOperator, WhereLogic, TableSchema } from '../types/sql';

interface WhereBlockProps {
  clauses: WhereClause[];
  tables: TableSchema[];
  onUpdate: (id: string, updates: Partial<WhereClause>) => void;
  onRemove: (id: string) => void;
}

const operators: WhereOperator[] = [
  '=', '!=', '<', '>', '<=', '>=',
  'LIKE', 'IN', 'NOT IN', 'IS NULL', 'IS NOT NULL', 'BETWEEN',
];

export function WhereBlock({ clauses, tables, onUpdate, onRemove }: WhereBlockProps) {
  if (clauses.length === 0) return null;

  const allColumns = tables.flatMap((t) =>
    t.columns.map((c) => ({ table: t.name, column: c.name }))
  );

  const noValue = (op: WhereOperator) => op === 'IS NULL' || op === 'IS NOT NULL';

  return (
    <div className="query-block where-block">
      <div className="block-header">
        <span className="block-label">WHERE</span>
      </div>
      <div className="block-body">
        {clauses.map((w, i) => (
          <div key={w.id} className="block-row block-row-wrap">
            {i > 0 && (
              <select
                value={w.logic}
                onChange={(e) => onUpdate(w.id, { logic: e.target.value as WhereLogic })}
                className="input-xs"
              >
                <option value="AND">AND</option>
                <option value="OR">OR</option>
              </select>
            )}

            {allColumns.length > 0 ? (
              <select
                value={w.table && w.column ? `${w.table}.${w.column}` : ''}
                onChange={(e) => {
                  const [table, ...rest] = e.target.value.split('.');
                  onUpdate(w.id, { table, column: rest.join('.') });
                }}
              >
                <option value="">-- Column --</option>
                {allColumns.map((c) => (
                  <option key={`${c.table}.${c.column}`} value={`${c.table}.${c.column}`}>
                    {c.table}.{c.column}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Column"
                value={w.column}
                onChange={(e) => onUpdate(w.id, { column: e.target.value })}
              />
            )}

            <select
              value={w.operator}
              onChange={(e) => onUpdate(w.id, { operator: e.target.value as WhereOperator })}
            >
              {operators.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>

            {!noValue(w.operator) && (
              <input
                type="text"
                placeholder="Value"
                value={w.value}
                onChange={(e) => onUpdate(w.id, { value: e.target.value })}
              />
            )}

            <label className="param-toggle" title="Use parameterized value (prevents SQL injection)">
              <input
                type="checkbox"
                checked={w.parameterized}
                onChange={(e) => onUpdate(w.id, { parameterized: e.target.checked })}
              />
              Param
            </label>

            <button className="btn-remove" onClick={() => onRemove(w.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
