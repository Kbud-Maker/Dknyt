import type { OrderByClause } from '../types/sql';

interface OrderByBlockProps {
  clauses: OrderByClause[];
  onRemove: (id: string) => void;
}

export function OrderByBlock({ clauses, onRemove }: OrderByBlockProps) {
  if (clauses.length === 0) return null;

  return (
    <div className="query-block orderby-block">
      <div className="block-header">
        <span className="block-label">ORDER BY</span>
      </div>
      <div className="block-body">
        {clauses.map((o) => (
          <div key={o.id} className="block-row">
            <span className="read-value">
              {o.table ? `${o.table}.` : ''}
              {o.column} {o.direction}
            </span>
            <button className="btn-remove" onClick={() => onRemove(o.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
