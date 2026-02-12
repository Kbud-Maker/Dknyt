import type { HavingClause, AggregateFunction, WhereOperator } from '../types/sql';

interface HavingBlockProps {
  clauses: HavingClause[];
  onRemove: (id: string) => void;
}

const aggregates: AggregateFunction[] = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'];
const operators: WhereOperator[] = ['=', '!=', '<', '>', '<=', '>='];

export function HavingBlock({ clauses, onRemove }: HavingBlockProps) {
  if (clauses.length === 0) return null;

  return (
    <div className="query-block having-block">
      <div className="block-header">
        <span className="block-label">HAVING</span>
      </div>
      <div className="block-body">
        {clauses.map((h) => (
          <div key={h.id} className="block-row">
            <span className="read-value">
              {h.aggregate}({h.column}) {h.operator} {h.value}
            </span>
            <button className="btn-remove" onClick={() => onRemove(h.id)}>
              ×
            </button>
          </div>
        ))}
        <p className="hint">
          Available: {aggregates.join(', ')} with {operators.join(', ')}
        </p>
      </div>
    </div>
  );
}
