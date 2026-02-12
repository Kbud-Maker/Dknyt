import type { TableSchema } from '../types/sql';

interface FromBlockProps {
  table: string;
  tables: TableSchema[];
  onChange: (table: string) => void;
}

export function FromBlock({ table, tables, onChange }: FromBlockProps) {
  return (
    <div className="query-block from-block">
      <div className="block-header">
        <span className="block-label">FROM</span>
      </div>
      <div className="block-body">
        {tables.length > 0 ? (
          <select value={table} onChange={(e) => onChange(e.target.value)}>
            <option value="">-- Select table --</option>
            {tables.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            placeholder="Table name"
            value={table}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
      </div>
    </div>
  );
}
