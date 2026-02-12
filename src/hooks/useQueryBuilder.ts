import { useState, useCallback } from 'react';
import type {
  QueryState,
  DatabaseConfig,
  SelectColumn,
  WhereClause,
  JoinClause,
  OrderByClause,
  GroupByClause,
  HavingClause,
  SavedQuery,
} from '../types/sql';
import { createEmptyQuery } from '../types/sql';

let idCounter = 0;
function nextId(): string {
  return `id_${++idCounter}_${Date.now()}`;
}

const STORAGE_KEY = 'sql_builder_history';
const SCHEMA_KEY = 'sql_builder_schema';

function loadHistory(): SavedQuery[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(queries: SavedQuery[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(queries));
}

export function loadSchemaFromStorage(): DatabaseConfig | null {
  try {
    const raw = localStorage.getItem(SCHEMA_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSchemaToStorage(config: DatabaseConfig) {
  localStorage.setItem(SCHEMA_KEY, JSON.stringify(config));
}

export function useQueryBuilder() {
  const [query, setQuery] = useState<QueryState>(createEmptyQuery());
  const [history, setHistory] = useState<SavedQuery[]>(loadHistory);
  const [dbConfig, setDbConfig] = useState<DatabaseConfig>(
    () => loadSchemaFromStorage() ?? { dialect: 'postgresql', tables: [] }
  );

  const updateQuery = useCallback((updater: (prev: QueryState) => QueryState) => {
    setQuery(updater);
  }, []);

  // SELECT
  const addSelectColumn = useCallback((col: Omit<SelectColumn, 'id'>) => {
    updateQuery((q) => ({ ...q, select: [...q.select, { ...col, id: nextId() }] }));
  }, [updateQuery]);

  const removeSelectColumn = useCallback((id: string) => {
    updateQuery((q) => ({ ...q, select: q.select.filter((s) => s.id !== id) }));
  }, [updateQuery]);

  const updateSelectColumn = useCallback((id: string, updates: Partial<SelectColumn>) => {
    updateQuery((q) => ({
      ...q,
      select: q.select.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  }, [updateQuery]);

  // FROM
  const setFromTable = useCallback((table: string) => {
    updateQuery((q) => ({ ...q, from: table }));
  }, [updateQuery]);

  // JOIN
  const addJoin = useCallback((join: Omit<JoinClause, 'id'>) => {
    updateQuery((q) => ({ ...q, joins: [...q.joins, { ...join, id: nextId() }] }));
  }, [updateQuery]);

  const removeJoin = useCallback((id: string) => {
    updateQuery((q) => ({ ...q, joins: q.joins.filter((j) => j.id !== id) }));
  }, [updateQuery]);

  const updateJoin = useCallback((id: string, updates: Partial<JoinClause>) => {
    updateQuery((q) => ({
      ...q,
      joins: q.joins.map((j) => (j.id === id ? { ...j, ...updates } : j)),
    }));
  }, [updateQuery]);

  // WHERE
  const addWhere = useCallback((clause: Omit<WhereClause, 'id'>) => {
    updateQuery((q) => ({ ...q, where: [...q.where, { ...clause, id: nextId() }] }));
  }, [updateQuery]);

  const removeWhere = useCallback((id: string) => {
    updateQuery((q) => ({ ...q, where: q.where.filter((w) => w.id !== id) }));
  }, [updateQuery]);

  const updateWhere = useCallback((id: string, updates: Partial<WhereClause>) => {
    updateQuery((q) => ({
      ...q,
      where: q.where.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    }));
  }, [updateQuery]);

  // GROUP BY
  const addGroupBy = useCallback((g: Omit<GroupByClause, 'id'>) => {
    updateQuery((q) => ({ ...q, groupBy: [...q.groupBy, { ...g, id: nextId() }] }));
  }, [updateQuery]);

  const removeGroupBy = useCallback((id: string) => {
    updateQuery((q) => ({ ...q, groupBy: q.groupBy.filter((g) => g.id !== id) }));
  }, [updateQuery]);

  // HAVING
  const addHaving = useCallback((h: Omit<HavingClause, 'id'>) => {
    updateQuery((q) => ({ ...q, having: [...q.having, { ...h, id: nextId() }] }));
  }, [updateQuery]);

  const removeHaving = useCallback((id: string) => {
    updateQuery((q) => ({ ...q, having: q.having.filter((h) => h.id !== id) }));
  }, [updateQuery]);

  // ORDER BY
  const addOrderBy = useCallback((o: Omit<OrderByClause, 'id'>) => {
    updateQuery((q) => ({ ...q, orderBy: [...q.orderBy, { ...o, id: nextId() }] }));
  }, [updateQuery]);

  const removeOrderBy = useCallback((id: string) => {
    updateQuery((q) => ({ ...q, orderBy: q.orderBy.filter((o) => o.id !== id) }));
  }, [updateQuery]);

  // LIMIT
  const setLimit = useCallback((limit?: number, offset?: number) => {
    updateQuery((q) => ({ ...q, limit: { limit, offset } }));
  }, [updateQuery]);

  // DISTINCT
  const toggleDistinct = useCallback(() => {
    updateQuery((q) => ({ ...q, distinct: !q.distinct }));
  }, [updateQuery]);

  // Reset
  const resetQuery = useCallback(() => {
    setQuery(createEmptyQuery());
  }, []);

  // History
  const saveToHistory = useCallback((name: string) => {
    const entry: SavedQuery = {
      id: nextId(),
      name,
      query: { ...query },
      timestamp: Date.now(),
    };
    const updated = [entry, ...history].slice(0, 50);
    setHistory(updated);
    saveHistory(updated);
  }, [query, history]);

  const loadFromHistory = useCallback((id: string) => {
    const entry = history.find((h) => h.id === id);
    if (entry) {
      setQuery({ ...entry.query });
    }
  }, [history]);

  const deleteFromHistory = useCallback((id: string) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    saveHistory(updated);
  }, [history]);

  // Schema
  const updateDbConfig = useCallback((config: DatabaseConfig) => {
    setDbConfig(config);
    saveSchemaToStorage(config);
  }, []);

  return {
    query,
    dbConfig,
    history,
    addSelectColumn,
    removeSelectColumn,
    updateSelectColumn,
    setFromTable,
    addJoin,
    removeJoin,
    updateJoin,
    addWhere,
    removeWhere,
    updateWhere,
    addGroupBy,
    removeGroupBy,
    addHaving,
    removeHaving,
    addOrderBy,
    removeOrderBy,
    setLimit,
    toggleDistinct,
    resetQuery,
    saveToHistory,
    loadFromHistory,
    deleteFromHistory,
    updateDbConfig,
  };
}
