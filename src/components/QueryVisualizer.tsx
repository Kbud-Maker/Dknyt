import type { QueryState } from '../types/sql';

interface QueryVisualizerProps {
  query: QueryState;
}

export function QueryVisualizer({ query }: QueryVisualizerProps) {
  if (!query.from) {
    return (
      <div className="query-visualizer empty">
        <p>Select a FROM table to see the visual query flow</p>
      </div>
    );
  }

  const tables = new Set<string>();
  tables.add(query.from);
  for (const j of query.joins) {
    if (j.table) tables.add(j.table);
  }

  return (
    <div className="query-visualizer">
      <h3>Query Flow</h3>
      <div className="flow-diagram">
        {/* Tables */}
        <div className="flow-section">
          <div className="flow-label">Tables</div>
          <div className="flow-nodes">
            {[...tables].map((t, i) => (
              <div key={t} className="flow-node table-node">
                {i > 0 && (
                  <div className="flow-connector">
                    <span className="connector-label">
                      {query.joins[i - 1]?.type ?? 'JOIN'}
                    </span>
                  </div>
                )}
                <div className="node-content">{t}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline */}
        <div className="flow-pipeline">
          {query.where.length > 0 && (
            <div className="pipeline-stage filter-stage">
              <span className="stage-icon">&#9632;</span>
              WHERE ({query.where.length} condition{query.where.length > 1 ? 's' : ''})
            </div>
          )}
          {query.groupBy.length > 0 && (
            <div className="pipeline-stage group-stage">
              <span className="stage-icon">&#9632;</span>
              GROUP BY ({query.groupBy.length} column{query.groupBy.length > 1 ? 's' : ''})
            </div>
          )}
          {query.having.length > 0 && (
            <div className="pipeline-stage having-stage">
              <span className="stage-icon">&#9632;</span>
              HAVING ({query.having.length})
            </div>
          )}
          {query.select.length > 0 && (
            <div className="pipeline-stage select-stage">
              <span className="stage-icon">&#9632;</span>
              SELECT{query.distinct ? ' DISTINCT' : ''} ({query.select.length} column
              {query.select.length > 1 ? 's' : ''})
            </div>
          )}
          {query.orderBy.length > 0 && (
            <div className="pipeline-stage order-stage">
              <span className="stage-icon">&#9632;</span>
              ORDER BY ({query.orderBy.length})
            </div>
          )}
          {query.limit.limit !== undefined && (
            <div className="pipeline-stage limit-stage">
              <span className="stage-icon">&#9632;</span>
              LIMIT {query.limit.limit}
              {query.limit.offset ? ` OFFSET ${query.limit.offset}` : ''}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
