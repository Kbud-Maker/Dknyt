import { useState } from 'react';
import type { DatabaseConfig as DbConfig, SqlDialect, TableSchema, ColumnSchema } from '../types/sql';

interface DatabaseConfigProps {
  config: DbConfig;
  onChange: (config: DbConfig) => void;
}

const dialects: { value: SqlDialect; label: string }[] = [
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'sqlite', label: 'SQLite' },
  { value: 'mssql', label: 'MS SQL Server' },
];

export function DatabaseConfigPanel({ config, onChange }: DatabaseConfigProps) {
  const [expanded, setExpanded] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [editingTable, setEditingTable] = useState<string | null>(null);
  const [newColName, setNewColName] = useState('');
  const [newColType, setNewColType] = useState('VARCHAR');
  const [schemaDDL, setSchemaDDL] = useState('');

  const addTable = () => {
    if (!newTableName.trim()) return;
    if (config.tables.some((t) => t.name === newTableName.trim())) return;
    onChange({
      ...config,
      tables: [...config.tables, { name: newTableName.trim(), columns: [] }],
    });
    setNewTableName('');
  };

  const removeTable = (name: string) => {
    onChange({
      ...config,
      tables: config.tables.filter((t) => t.name !== name),
    });
  };

  const addColumn = (tableName: string) => {
    if (!newColName.trim()) return;
    onChange({
      ...config,
      tables: config.tables.map((t) =>
        t.name === tableName
          ? {
              ...t,
              columns: [
                ...t.columns,
                {
                  name: newColName.trim(),
                  type: newColType,
                  nullable: true,
                  primaryKey: false,
                },
              ],
            }
          : t
      ),
    });
    setNewColName('');
  };

  const removeColumn = (tableName: string, colName: string) => {
    onChange({
      ...config,
      tables: config.tables.map((t) =>
        t.name === tableName
          ? { ...t, columns: t.columns.filter((c) => c.name !== colName) }
          : t
      ),
    });
  };

  const parseDDL = () => {
    const tables: TableSchema[] = [];
    const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`\[]?(\w+)["`\]]?\s*\(([\s\S]*?)\);/gi;

    let match;
    while ((match = tableRegex.exec(schemaDDL)) !== null) {
      const tableName = match[1];
      const body = match[2];
      const columns: ColumnSchema[] = [];

      const lines = body.split(',').map((l) => l.trim()).filter(Boolean);
      for (const line of lines) {
        if (/^\s*(PRIMARY|FOREIGN|UNIQUE|INDEX|KEY|CONSTRAINT|CHECK)/i.test(line)) continue;
        const colMatch = line.match(/^["`\[]?(\w+)["`\]]?\s+(\w+(?:\([^)]*\))?)/);
        if (colMatch) {
          columns.push({
            name: colMatch[1],
            type: colMatch[2].toUpperCase(),
            nullable: !/NOT\s+NULL/i.test(line),
            primaryKey: /PRIMARY\s+KEY/i.test(line),
          });
        }
      }
      tables.push({ name: tableName, columns });
    }

    if (tables.length > 0) {
      onChange({ ...config, tables: [...config.tables, ...tables] });
      setSchemaDDL('');
    }
  };

  return (
    <div className="db-config">
      <div className="config-header" onClick={() => setExpanded(!expanded)}>
        <h3>Database Configuration</h3>
        <span className={`chevron ${expanded ? 'open' : ''}`}>&#9654;</span>
      </div>

      {expanded && (
        <div className="config-body">
          <div className="dialect-select">
            <label>SQL Dialect</label>
            <select
              value={config.dialect}
              onChange={(e) => onChange({ ...config, dialect: e.target.value as SqlDialect })}
            >
              {dialects.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="schema-section">
            <h4>Tables & Columns</h4>

            <div className="ddl-import">
              <textarea
                placeholder="Paste CREATE TABLE DDL here to auto-import schema..."
                value={schemaDDL}
                onChange={(e) => setSchemaDDL(e.target.value)}
                rows={4}
              />
              <button onClick={parseDDL} disabled={!schemaDDL.trim()}>
                Import DDL
              </button>
            </div>

            <div className="add-table-row">
              <input
                type="text"
                placeholder="New table name"
                value={newTableName}
                onChange={(e) => setNewTableName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTable()}
              />
              <button onClick={addTable}>Add Table</button>
            </div>

            {config.tables.map((table) => (
              <div key={table.name} className="table-schema">
                <div className="table-header">
                  <strong
                    onClick={() =>
                      setEditingTable(editingTable === table.name ? null : table.name)
                    }
                  >
                    {table.name}
                  </strong>
                  <span className="col-count">{table.columns.length} cols</span>
                  <button className="btn-remove-sm" onClick={() => removeTable(table.name)}>
                    ×
                  </button>
                </div>

                {editingTable === table.name && (
                  <div className="table-columns">
                    {table.columns.map((col) => (
                      <div key={col.name} className="col-row">
                        <span className={`col-name ${col.primaryKey ? 'pk' : ''}`}>
                          {col.name}
                        </span>
                        <span className="col-type">{col.type}</span>
                        <span className="col-null">{col.nullable ? 'NULL' : 'NOT NULL'}</span>
                        <button
                          className="btn-remove-sm"
                          onClick={() => removeColumn(table.name, col.name)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <div className="add-col-row">
                      <input
                        type="text"
                        placeholder="Column name"
                        value={newColName}
                        onChange={(e) => setNewColName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addColumn(table.name)}
                      />
                      <input
                        type="text"
                        placeholder="Type"
                        value={newColType}
                        onChange={(e) => setNewColType(e.target.value)}
                        className="input-sm"
                      />
                      <button onClick={() => addColumn(table.name)}>Add</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
