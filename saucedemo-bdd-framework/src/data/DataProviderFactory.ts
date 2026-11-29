import { DataProvider, DataSourceName } from './DataProvider';
import { ExcelDataProvider } from './ExcelDataProvider';
import { RedisDataProvider } from './RedisDataProvider';
import { SqliteDataProvider } from './SqliteDataProvider';

/**
 * Adding a new source (CSV, REST API, ...) = write a class that implements
 * DataProvider and add one line here.
 */
const builders: Record<DataSourceName, () => DataProvider> = {
  excel: () => new ExcelDataProvider(),
  database: () => new SqliteDataProvider(),
  redis: () => new RedisDataProvider(),
};

// One provider per source per worker process; connections are reused across scenarios.
const instances = new Map<DataSourceName, DataProvider>();

export function isDataSource(value: string): value is DataSourceName {
  return value in builders;
}

export function getDataProvider(source: string): DataProvider {
  const name = source.trim().toLowerCase();
  if (!isDataSource(name)) {
    throw new Error(`Unknown data source "${source}". Available: ${Object.keys(builders).join(', ')}`);
  }
  let provider = instances.get(name);
  if (!provider) {
    provider = builders[name]();
    instances.set(name, provider);
  }
  return provider;
}

export async function disposeDataProviders(): Promise<void> {
  await Promise.all([...instances.values()].map((p) => p.dispose()));
  instances.clear();
}
