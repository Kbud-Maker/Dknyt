import type { GroupByClause, TableSchema } from '../types/sql';

interface GroupByBlockProps {
  clauses: GroupByClause[];
  tables: TableSchema[];
  onRemove: (id: string) => void;
}

export function GroupByBlock({ clauses, tables, onRemove }: GroupByBlockProps) {
  if (clauses.length === 0) return null;

  return (
    <div className="query-block groupby-block">
      <div className="block-header">
        <span className="block-label">GROUP BY</span>
      </div>
      <div className="block-body">
        {clauses.map((g) => (
          <div key={g.id} className="block-row">
            <span className="read-value">
              {g.table ? `${g.table}.` : ''}
              {g.column}
            </span>
            <button className="btn-remove" onClick={() => onRemove(g.id)}>
              ×
            </button>
          </div>
        ))}
        {clauses.length === 0 && tables.length === 0 && (
          <span className="hint">Add columns via SELECT first</span>
        )}
      </div>
    </div>
  );
}
