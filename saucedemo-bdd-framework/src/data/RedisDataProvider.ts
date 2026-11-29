import Redis from 'ioredis';
import { env } from '../config/env';
import { DataProvider, DataRecord } from './DataProvider';

/**
 * Reads records stored as Redis hashes under `<dataset>:<key>`,
 * e.g. HGETALL customers:standard_shopper
 */
export class RedisDataProvider implements DataProvider {
  readonly name = 'redis' as const;
  private client?: Redis;

  private connection(): Redis {
    this.client ??= new Redis({
      host: env.redis.host,
      port: env.redis.port,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      // fail fast instead of hanging a scenario for minutes when Redis is down
      retryStrategy: () => null,
    });
    // errors are surfaced through the rejected connect()/command, so don't also spam stderr
    this.client.on('error', () => undefined);
    return this.client;
  }

  async getRecord(dataset: string, key: string): Promise<DataRecord> {
    const client = this.connection();
    if (client.status === 'wait') {
      try {
        await client.connect();
      } catch (error) {
        throw new Error(
          `Redis: cannot connect to ${env.redis.host}:${env.redis.port} (${(error as Error).message}). ` +
            'Start Redis and run "npm run seed", or exclude these scenarios with --tags "not @redis".',
          { cause: error },
        );
      }
    }

    const record = await client.hgetall(`${dataset}:${key}`);
    if (Object.keys(record).length === 0) {
      throw new Error(`Redis: no hash found at "${dataset}:${key}". Did you run "npm run seed"?`);
    }
    return record;
  }

  async dispose(): Promise<void> {
    if (this.client && this.client.status !== 'end') {
      this.client.disconnect();
    }
    this.client = undefined;
  }
}
