/** One row of test data. Column names are the same in every source. */
export type DataRecord = Record<string, string>;

export type DataSourceName = 'excel' | 'database' | 'redis';

/**
 * Every data source (Excel, SQLite, Redis) implements this, so a step can ask
 * for "customer standard_shopper" without caring where the data lives.
 *
 *  - dataset: a sheet name, table name or Redis key prefix (e.g. "users")
 *  - key:     the value of the record's `key` column
 */
export interface DataProvider {
  readonly name: DataSourceName;
  getRecord(dataset: string, key: string): Promise<DataRecord>;
  dispose(): Promise<void>;
}
