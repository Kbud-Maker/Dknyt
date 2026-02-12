import type { LimitClause } from '../types/sql';

interface LimitBlockProps {
  limit: LimitClause;
  onChange: (limit?: number, offset?: number) => void;
}

export function LimitBlock({ limit, onChange }: LimitBlockProps) {
  return (
    <div className="query-block limit-block">
      <div className="block-header">
        <span className="block-label">LIMIT / OFFSET</span>
      </div>
      <div className="block-body">
        <div className="block-row">
          <label>
            LIMIT
            <input
              type="number"
              min={0}
              placeholder="—"
              value={limit.limit ?? ''}
              onChange={(e) =>
                onChange(
                  e.target.value ? parseInt(e.target.value, 10) : undefined,
                  limit.offset
                )
              }
            />
          </label>
          <label>
            OFFSET
            <input
              type="number"
              min={0}
              placeholder="—"
              value={limit.offset ?? ''}
              onChange={(e) =>
                onChange(
                  limit.limit,
                  e.target.value ? parseInt(e.target.value, 10) : undefined
                )
              }
            />
          </label>
        </div>
      </div>
    </div>
  );
}
