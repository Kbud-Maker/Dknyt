import type { JoinClause, JoinType, TableSchema } from '../types/sql';

interface JoinBlockProps {
  joins: JoinClause[];
  tables: TableSchema[];
  onUpdate: (id: string, updates: Partial<JoinClause>) => void;
  onRemove: (id: string) => void;
}

const joinTypes: JoinType[] = [
  'INNER JOIN',
  'LEFT JOIN',
  'RIGHT JOIN',
  'FULL OUTER JOIN',
  'CROSS JOIN',
];

export function JoinBlock({ joins, tables, onUpdate, onRemove }: JoinBlockProps) {
  if (joins.length === 0) return null;

  return (
    <div className="query-block join-block">
      <div className="block-header">
        <span className="block-label">JOIN</span>
      </div>
      <div className="block-body">
        {joins.map((join) => (
          <div key={join.id} className="block-row block-row-wrap">
            <select
              value={join.type}
              onChange={(e) => onUpdate(join.id, { type: e.target.value as JoinType })}
            >
              {joinTypes.map((jt) => (
                <option key={jt} value={jt}>
                  {jt}
                </option>
              ))}
            </select>

            {tables.length > 0 ? (
              <select
                value={join.table}
                onChange={(e) => onUpdate(join.id, { table: e.target.value })}
              >
                <option value="">-- Table --</option>
                {tables.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Table"
                value={join.table}
                onChange={(e) => onUpdate(join.id, { table: e.target.value })}
              />
            )}

            <span className="keyword">ON</span>

            <input
              type="text"
              placeholder="left.col"
              value={join.onLeft}
              onChange={(e) => onUpdate(join.id, { onLeft: e.target.value })}
            />
            <span className="keyword">=</span>
            <input
              type="text"
              placeholder="right.col"
              value={join.onRight}
              onChange={(e) => onUpdate(join.id, { onRight: e.target.value })}
            />

            <button className="btn-remove" onClick={() => onRemove(join.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
