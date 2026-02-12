export type SqlDialect = 'mysql' | 'postgresql' | 'sqlite' | 'mssql';

export interface DatabaseConfig {
  dialect: SqlDialect;
  tables: TableSchema[];
}

export interface TableSchema {
  name: string;
  columns: ColumnSchema[];
}

export interface ColumnSchema {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
}

export type JoinType = 'INNER JOIN' | 'LEFT JOIN' | 'RIGHT JOIN' | 'FULL OUTER JOIN' | 'CROSS JOIN';

export type OrderDirection = 'ASC' | 'DESC';

export type AggregateFunction = 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX';

export type WhereOperator = '=' | '!=' | '<' | '>' | '<=' | '>=' | 'LIKE' | 'IN' | 'NOT IN' | 'IS NULL' | 'IS NOT NULL' | 'BETWEEN';

export type WhereLogic = 'AND' | 'OR';

export interface SelectColumn {
  id: string;
  table?: string;
  column: string;
  alias?: string;
  aggregate?: AggregateFunction;
}

export interface WhereClause {
  id: string;
  logic: WhereLogic;
  table?: string;
  column: string;
  operator: WhereOperator;
  value: string;
  parameterized: boolean;
}

export interface JoinClause {
  id: string;
  type: JoinType;
  table: string;
  onLeft: string;
  onRight: string;
}

export interface OrderByClause {
  id: string;
  table?: string;
  column: string;
  direction: OrderDirection;
}

export interface GroupByClause {
  id: string;
  table?: string;
  column: string;
}

export interface HavingClause {
  id: string;
  aggregate: AggregateFunction;
  column: string;
  operator: WhereOperator;
  value: string;
}

export interface LimitClause {
  limit?: number;
  offset?: number;
}

export interface QueryState {
  select: SelectColumn[];
  from: string;
  joins: JoinClause[];
  where: WhereClause[];
  groupBy: GroupByClause[];
  having: HavingClause[];
  orderBy: OrderByClause[];
  limit: LimitClause;
  distinct: boolean;
}

export interface SavedQuery {
  id: string;
  name: string;
  query: QueryState;
  timestamp: number;
}

export function createEmptyQuery(): QueryState {
  return {
    select: [],
    from: '',
    joins: [],
    where: [],
    groupBy: [],
    having: [],
    orderBy: [],
    limit: {},
    distinct: false,
  };
}
