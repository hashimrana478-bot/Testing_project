import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env';
import { DataProvider, DataRecord } from './DataProvider';

// Table names can't be bound as SQL parameters, so we whitelist the shape instead.
const SAFE_IDENTIFIER = /^[a-z_][a-z0-9_]*$/i;

/**
 * Reads rows from a SQLite database. Each dataset is a table with a `key` column.
 * Uses Node's built-in node:sqlite, so there is nothing native to compile.
 */
export class SqliteDataProvider implements DataProvider {
  readonly name = 'database' as const;
  private db?: DatabaseSync;

  constructor(private readonly filePath: string = env.sqlitePath) {}

  private connection(): DatabaseSync {
    // read-only: tests should never mutate shared data (throws if the file is missing)
    this.db ??= new DatabaseSync(this.filePath, { readOnly: true });
    return this.db;
  }

  async getRecord(dataset: string, key: string): Promise<DataRecord> {
    if (!SAFE_IDENTIFIER.test(dataset)) {
      throw new Error(`Database: "${dataset}" is not a valid table name`);
    }

    const row = this.connection().prepare(`SELECT * FROM ${dataset} WHERE key = ?`).get(key);
    if (!row) {
      throw new Error(`Database: no row with key "${key}" in table "${dataset}"`);
    }

    return Object.fromEntries(Object.entries(row).map(([col, value]) => [col, String(value ?? '')]));
  }

  async dispose(): Promise<void> {
    this.db?.close();
    this.db = undefined;
  }
}
