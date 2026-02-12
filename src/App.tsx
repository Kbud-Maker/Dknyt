import { useMemo } from 'react';
import { useQueryBuilder } from './hooks/useQueryBuilder';
import { generateSQL, validateQuery } from './utils/sqlGenerator';
import { BlockPalette } from './components/BlockPalette';
import { FromBlock } from './components/FromBlock';
import { SelectBlock } from './components/SelectBlock';
import { JoinBlock } from './components/JoinBlock';
import { WhereBlock } from './components/WhereBlock';
import { GroupByBlock } from './components/GroupByBlock';
import { HavingBlock } from './components/HavingBlock';
import { OrderByBlock } from './components/OrderByBlock';
import { LimitBlock } from './components/LimitBlock';
import { SqlOutput } from './components/SqlOutput';
import { DatabaseConfigPanel } from './components/DatabaseConfig';
import { QueryHistory } from './components/QueryHistory';
import { QueryVisualizer } from './components/QueryVisualizer';
import './App.css';

function App() {
  const builder = useQueryBuilder();

  const sql = useMemo(
    () => generateSQL(builder.query, builder.dbConfig.dialect),
    [builder.query, builder.dbConfig.dialect]
  );

  const errors = useMemo(() => validateQuery(builder.query), [builder.query]);

  const handleAddSelect = () => {
    builder.addSelectColumn({ column: '', table: '' });
  };

  const handleAddJoin = () => {
    builder.addJoin({ type: 'INNER JOIN', table: '', onLeft: '', onRight: '' });
  };

  const handleAddWhere = () => {
    builder.addWhere({
      logic: 'AND',
      column: '',
      operator: '=',
      value: '',
      parameterized: false,
    });
  };

  const handleAddGroupBy = () => {
    const cols = builder.dbConfig.tables.flatMap((t) =>
      t.columns.map((c) => ({ table: t.name, column: c.name }))
    );
    if (cols.length > 0) {
      builder.addGroupBy({ table: cols[0].table, column: cols[0].column });
    } else {
      builder.addGroupBy({ column: '' });
    }
  };

  const handleAddHaving = () => {
    builder.addHaving({ aggregate: 'COUNT', column: '*', operator: '>', value: '0' });
  };

  const handleAddOrderBy = () => {
    const cols = builder.dbConfig.tables.flatMap((t) =>
      t.columns.map((c) => ({ table: t.name, column: c.name }))
    );
    if (cols.length > 0) {
      builder.addOrderBy({ table: cols[0].table, column: cols[0].column, direction: 'ASC' });
    } else {
      builder.addOrderBy({ column: '', direction: 'ASC' });
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>SQL Query Builder</h1>
        <p className="subtitle">
          Build SQL queries visually — dialect:{' '}
          <strong>{builder.dbConfig.dialect.toUpperCase()}</strong>
        </p>
      </header>

      <div className="app-layout">
        <aside className="sidebar">
          <DatabaseConfigPanel config={builder.dbConfig} onChange={builder.updateDbConfig} />
          <BlockPalette
            onAddSelect={handleAddSelect}
            onAddJoin={handleAddJoin}
            onAddWhere={handleAddWhere}
            onAddGroupBy={handleAddGroupBy}
            onAddHaving={handleAddHaving}
            onAddOrderBy={handleAddOrderBy}
          />
          <QueryHistory
            history={builder.history}
            onLoad={builder.loadFromHistory}
            onDelete={builder.deleteFromHistory}
            onSave={builder.saveToHistory}
          />
          <button className="btn-reset" onClick={builder.resetQuery}>
            Reset Query
          </button>
        </aside>

        <main className="builder-main">
          <div className="builder-canvas">
            <FromBlock
              table={builder.query.from}
              tables={builder.dbConfig.tables}
              onChange={builder.setFromTable}
            />

            <SelectBlock
              columns={builder.query.select}
              tables={builder.dbConfig.tables}
              distinct={builder.query.distinct}
              onToggleDistinct={builder.toggleDistinct}
              onUpdate={builder.updateSelectColumn}
              onRemove={builder.removeSelectColumn}
            />

            <JoinBlock
              joins={builder.query.joins}
              tables={builder.dbConfig.tables}
              onUpdate={builder.updateJoin}
              onRemove={builder.removeJoin}
            />

            <WhereBlock
              clauses={builder.query.where}
              tables={builder.dbConfig.tables}
              onUpdate={builder.updateWhere}
              onRemove={builder.removeWhere}
            />

            <GroupByBlock
              clauses={builder.query.groupBy}
              tables={builder.dbConfig.tables}
              onRemove={builder.removeGroupBy}
            />

            <HavingBlock clauses={builder.query.having} onRemove={builder.removeHaving} />

            <OrderByBlock clauses={builder.query.orderBy} onRemove={builder.removeOrderBy} />

            <LimitBlock limit={builder.query.limit} onChange={builder.setLimit} />
          </div>

          <QueryVisualizer query={builder.query} />
        </main>

        <aside className="output-panel">
          <SqlOutput sql={sql} errors={errors} />
        </aside>
      </div>
    </div>
  );
}

export default App;
