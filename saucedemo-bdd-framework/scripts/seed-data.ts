/**
 * Generates the test data sources from src/data/seed-data.ts:
 *   - test-data/test-data.xlsx   (Excel)
 *   - test-data/test-data.db     (SQLite)
 *   - Redis hashes               (only if a Redis server is reachable)
 *
 * Run with: npm run seed
 */
import ExcelJS from 'exceljs';
import Redis from 'ioredis';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../src/config/env';
import { datasets } from '../src/data/seed-data';
import { logger } from '../src/utils/logger';

type Row = Record<string, string>;

async function seedExcel(): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  for (const [name, rows] of Object.entries(datasets)) {
    const sheet = workbook.addWorksheet(name);
    const columns = Object.keys(rows[0]);
    sheet.columns = columns.map((header) => ({ header, key: header, width: 22 }));
    sheet.getRow(1).font = { bold: true };
    rows.forEach((row: Row) => sheet.addRow(row));
  }
  fs.mkdirSync(path.dirname(env.excelPath), { recursive: true });
  await workbook.xlsx.writeFile(env.excelPath);
  logger.info(`Excel data written to ${env.excelPath}`);
}

function seedSqlite(): void {
  fs.mkdirSync(path.dirname(env.sqlitePath), { recursive: true });
  fs.rmSync(env.sqlitePath, { force: true });

  const db = new DatabaseSync(env.sqlitePath);
  for (const [table, rows] of Object.entries(datasets)) {
    const columns = Object.keys(rows[0]);
    const columnDefs = columns.map((c) => (c === 'key' ? 'key TEXT PRIMARY KEY' : `${c} TEXT NOT NULL`));
    db.exec(`CREATE TABLE ${table} (${columnDefs.join(', ')})`);

    const insert = db.prepare(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    );
    db.exec('BEGIN');
    for (const row of rows as Row[]) {
      insert.run(...columns.map((c) => row[c]));
    }
    db.exec('COMMIT');
  }
  db.close();
  logger.info(`SQLite data written to ${env.sqlitePath}`);
}

async function seedRedis(): Promise<void> {
  const client = new Redis({
    host: env.redis.host,
    port: env.redis.port,
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    retryStrategy: () => null,
  });
  client.on('error', () => undefined);
  try {
    await client.connect();
    for (const [dataset, rows] of Object.entries(datasets)) {
      for (const row of rows as Row[]) {
        await client.hset(`${dataset}:${row.key}`, row);
      }
    }
    logger.info(`Redis data written to ${env.redis.host}:${env.redis.port}`);
  } catch {
    logger.warn(`Redis not reachable at ${env.redis.host}:${env.redis.port} - skipped (@redis scenarios will fail)`);
  } finally {
    client.disconnect();
  }
}

async function main(): Promise<void> {
  await seedExcel();
  seedSqlite();
  await seedRedis();
}

main().catch((error) => {
  logger.error(String(error));
  process.exit(1);
});
