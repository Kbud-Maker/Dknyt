import { useState } from 'react';

interface SqlOutputProps {
  sql: string;
  errors: string[];
}

function highlightSQL(sql: string): string {
  const keywords =
    /\b(SELECT|DISTINCT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|ON|AND|OR|ORDER\s+BY|GROUP\s+BY|HAVING|LIMIT|OFFSET|AS|IN|NOT|LIKE|BETWEEN|IS|NULL|COUNT|SUM|AVG|MIN|MAX|TOP|FETCH|NEXT|ROWS|ONLY|ASC|DESC)\b/gi;
  const strings = /('(?:[^']|'')*')/g;
  const numbers = /\b(\d+)\b/g;
  const params = /(\$\d+|@p\d+|\?)/g;

  let result = sql
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  result = result.replace(strings, '<span class="sql-string">$1</span>');
  result = result.replace(keywords, '<span class="sql-keyword">$1</span>');
  result = result.replace(numbers, '<span class="sql-number">$1</span>');
  result = result.replace(params, '<span class="sql-param">$1</span>');

  return result;
}

export function SqlOutput({ sql, errors }: SqlOutputProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = sql;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="sql-output">
      <div className="output-header">
        <h3>Generated SQL</h3>
        <button className={`btn-copy ${copied ? 'copied' : ''}`} onClick={handleCopy}>
          {copied ? 'Copied!' : 'Copy SQL'}
        </button>
      </div>

      {errors.length > 0 && (
        <div className="validation-errors">
          {errors.map((err, i) => (
            <div key={i} className="error-msg">
              {err}
            </div>
          ))}
        </div>
      )}

      <pre className="sql-code">
        <code dangerouslySetInnerHTML={{ __html: highlightSQL(sql) }} />
      </pre>
    </div>
  );
}
