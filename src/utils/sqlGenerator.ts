import type { QueryState, SqlDialect, WhereClause } from '../types/sql';

function quoteIdentifier(name: string, dialect: SqlDialect): string {
  switch (dialect) {
    case 'mysql':
      return `\`${name}\``;
    case 'mssql':
      return `[${name}]`;
    default:
      return `"${name}"`;
  }
}

function formatColumn(table: string | undefined, column: string, dialect: SqlDialect): string {
  if (column === '*') return table ? `${quoteIdentifier(table, dialect)}.*` : '*';
  const col = quoteIdentifier(column, dialect);
  return table ? `${quoteIdentifier(table, dialect)}.${col}` : col;
}

function formatWhereValue(clause: WhereClause, paramIndex: number, dialect: SqlDialect): string {
  if (clause.operator === 'IS NULL' || clause.operator === 'IS NOT NULL') {
    return '';
  }

  if (clause.parameterized) {
    switch (dialect) {
      case 'postgresql':
        return ` $${paramIndex}`;
      case 'mssql':
        return ` @p${paramIndex}`;
      default:
        return ' ?';
    }
  }

  if (clause.operator === 'IN' || clause.operator === 'NOT IN') {
    return ` (${clause.value})`;
  }

  if (clause.operator === 'BETWEEN') {
    return ` ${clause.value}`;
  }

  const num = Number(clause.value);
  if (!isNaN(num) && clause.value.trim() !== '') {
    return ` ${clause.value}`;
  }

  return ` '${clause.value.replace(/'/g, "''")}'`;
}

export function generateSQL(query: QueryState, dialect: SqlDialect): string {
  const lines: string[] = [];

  // SELECT
  if (query.select.length === 0) {
    lines.push(`SELECT${query.distinct ? ' DISTINCT' : ''} *`);
  } else {
    const cols = query.select.map((s) => {
      let col = formatColumn(s.table, s.column, dialect);
      if (s.aggregate) {
        col = `${s.aggregate}(${col})`;
      }
      if (s.alias) {
        col += ` AS ${quoteIdentifier(s.alias, dialect)}`;
      }
      return col;
    });
    lines.push(`SELECT${query.distinct ? ' DISTINCT' : ''}`);
    lines.push('  ' + cols.join(',\n  '));
  }

  // FROM
  if (query.from) {
    lines.push(`FROM ${quoteIdentifier(query.from, dialect)}`);
  }

  // JOINS
  for (const join of query.joins) {
    lines.push(`${join.type} ${quoteIdentifier(join.table, dialect)}`);
    lines.push(`  ON ${join.onLeft} = ${join.onRight}`);
  }

  // WHERE
  let paramIndex = 1;
  if (query.where.length > 0) {
    lines.push('WHERE');
    query.where.forEach((w, i) => {
      const prefix = i === 0 ? '  ' : `  ${w.logic} `;
      const col = formatColumn(w.table, w.column, dialect);
      const val = formatWhereValue(w, paramIndex, dialect);
      if (w.parameterized) paramIndex++;
      lines.push(`${prefix}${col} ${w.operator}${val}`);
    });
  }

  // GROUP BY
  if (query.groupBy.length > 0) {
    const cols = query.groupBy.map((g) => formatColumn(g.table, g.column, dialect));
    lines.push(`GROUP BY ${cols.join(', ')}`);
  }

  // HAVING
  if (query.having.length > 0) {
    lines.push('HAVING');
    query.having.forEach((h, i) => {
      const prefix = i === 0 ? '  ' : '  AND ';
      const col = quoteIdentifier(h.column, dialect);
      const num = Number(h.value);
      const val = !isNaN(num) && h.value.trim() !== '' ? h.value : `'${h.value}'`;
      lines.push(`${prefix}${h.aggregate}(${col}) ${h.operator} ${val}`);
    });
  }

  // ORDER BY
  if (query.orderBy.length > 0) {
    const cols = query.orderBy.map(
      (o) => `${formatColumn(o.table, o.column, dialect)} ${o.direction}`
    );
    lines.push(`ORDER BY ${cols.join(', ')}`);
  }

  // LIMIT / OFFSET
  if (query.limit.limit !== undefined) {
    if (dialect === 'mssql') {
      if (query.orderBy.length > 0) {
        lines.push(`OFFSET ${query.limit.offset ?? 0} ROWS`);
        lines.push(`FETCH NEXT ${query.limit.limit} ROWS ONLY`);
      } else {
        // MSSQL needs TOP when no ORDER BY
        lines[0] = lines[0].replace('SELECT', `SELECT TOP ${query.limit.limit}`);
      }
    } else {
      lines.push(`LIMIT ${query.limit.limit}`);
      if (query.limit.offset !== undefined && query.limit.offset > 0) {
        lines.push(`OFFSET ${query.limit.offset}`);
      }
    }
  }

  return lines.join('\n') + ';';
}

export function validateQuery(query: QueryState): string[] {
  const errors: string[] = [];

  if (!query.from) {
    errors.push('A FROM table is required');
  }

  if (query.having.length > 0 && query.groupBy.length === 0) {
    errors.push('HAVING requires a GROUP BY clause');
  }

  for (const w of query.where) {
    if (w.operator !== 'IS NULL' && w.operator !== 'IS NOT NULL' && !w.value && !w.parameterized) {
      errors.push(`WHERE condition on "${w.column}" is missing a value`);
    }
  }

  for (const join of query.joins) {
    if (!join.table || !join.onLeft || !join.onRight) {
      errors.push('Incomplete JOIN clause');
    }
  }

  return errors;
}
