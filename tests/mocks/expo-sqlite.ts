import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

/**
 * Implementação de teste da API síncrona do expo-sqlite, sobre o SQLite
 * embutido no Node. Só existe para os testes; a app continua a usar a BD nativa.
 */
class TestDatabase {
  private inner = new DatabaseSync(':memory:');
  private depth = 0;

  reset() {
    this.inner.close();
    this.inner = new DatabaseSync(':memory:');
    this.depth = 0;
  }

  execSync(sql: string) {
    this.inner.exec(sql);
  }

  runSync(sql: string, params: readonly SQLInputValue[] = []) {
    const result = this.inner.prepare(sql).run(...params);
    return {
      changes: Number(result.changes),
      lastInsertRowId: Number(result.lastInsertRowid),
    };
  }

  getAllSync<T>(sql: string, params: readonly SQLInputValue[] = []): T[] {
    return this.inner.prepare(sql).all(...params) as T[];
  }

  getFirstSync<T>(sql: string, params: readonly SQLInputValue[] = []): T | null {
    return (this.inner.prepare(sql).get(...params) ?? null) as T | null;
  }

  withTransactionSync<T>(fn: () => T): T {
    if (this.depth > 0) {
      return fn();
    }

    this.inner.exec('BEGIN');
    this.depth += 1;
    try {
      const result = fn();
      this.inner.exec('COMMIT');
      return result;
    } catch (error) {
      this.inner.exec('ROLLBACK');
      throw error;
    } finally {
      this.depth -= 1;
    }
  }
}

let database: TestDatabase | null = null;

export function openDatabaseSync() {
  database ??= new TestDatabase();
  return database;
}

export function resetTestDatabase() {
  database?.reset();
}
