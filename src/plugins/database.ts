import { createPool, type DatabasePool } from 'slonik';
import config from '../config/index.js';

let pool: DatabasePool | null = null;

export async function createDatabasePool(): Promise<DatabasePool> {
  if (pool) {
    return pool;
  }

  pool = await createPool(config.get('database.connectionString'));
  return pool;
}

export async function closeDatabasePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

export { pool };
