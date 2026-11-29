import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config();

export type BrowserName = 'chromium' | 'firefox' | 'webkit';

const asBool = (value: string | undefined, fallback: boolean): boolean =>
  value === undefined ? fallback : value.trim().toLowerCase() === 'true';

const asBrowser = (value: string | undefined): BrowserName => {
  const name = (value ?? 'chromium').trim().toLowerCase();
  if (name !== 'chromium' && name !== 'firefox' && name !== 'webkit') {
    throw new Error(`Unsupported BROWSER "${value}". Use chromium, firefox or webkit.`);
  }
  return name;
};

const fromRoot = (p: string): string => path.resolve(process.cwd(), p);

export const env = {
  baseUrl: (process.env.BASE_URL ?? 'https://www.saucedemo.com').replace(/\/$/, ''),
  browser: asBrowser(process.env.BROWSER),
  headless: asBool(process.env.HEADLESS, true),
  slowMo: Number(process.env.SLOW_MO ?? 0),
  timeout: Number(process.env.TIMEOUT_MS ?? 15_000),
  excelPath: fromRoot(process.env.EXCEL_PATH ?? 'test-data/test-data.xlsx'),
  sqlitePath: fromRoot(process.env.SQLITE_PATH ?? 'test-data/test-data.db'),
  redis: {
    host: process.env.REDIS_HOST ?? '127.0.0.1',
    port: Number(process.env.REDIS_PORT ?? 6379),
  },
} as const;
