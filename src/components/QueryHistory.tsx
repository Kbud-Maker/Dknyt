import type { SavedQuery } from '../types/sql';
import { useState } from 'react';

interface QueryHistoryProps {
  history: SavedQuery[];
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
  onSave: (name: string) => void;
}

export function QueryHistory({ history, onLoad, onDelete, onSave }: QueryHistoryProps) {
  const [expanded, setExpanded] = useState(false);
  const [saveName, setSaveName] = useState('');

  const handleSave = () => {
    if (saveName.trim()) {
      onSave(saveName.trim());
      setSaveName('');
    }
  };

  return (
    <div className="query-history">
      <div className="history-header" onClick={() => setExpanded(!expanded)}>
        <h3>Query History ({history.length})</h3>
        <span className={`chevron ${expanded ? 'open' : ''}`}>&#9654;</span>
      </div>

      {expanded && (
        <div className="history-body">
          <div className="save-row">
            <input
              type="text"
              placeholder="Query name..."
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <button onClick={handleSave} disabled={!saveName.trim()}>
              Save Current
            </button>
          </div>

          {history.length === 0 ? (
            <p className="hint">No saved queries yet</p>
          ) : (
            <div className="history-list">
              {history.map((entry) => (
                <div key={entry.id} className="history-item">
                  <div className="history-info">
                    <strong>{entry.name}</strong>
                    <span className="history-date">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="history-actions">
                    <button className="btn-sm" onClick={() => onLoad(entry.id)}>
                      Load
                    </button>
                    <button className="btn-sm btn-danger" onClick={() => onDelete(entry.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
