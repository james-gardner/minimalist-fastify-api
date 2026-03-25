import { createPool, type DatabasePool } from 'slonik';
import config from '../config/index.js';

let pool: DatabasePool | null = null;
let poolPromise: Promise<DatabasePool> | null = null;

export async function createDatabasePool(): Promise<DatabasePool> {
  if (pool) {
    return pool;
  }

  // Use a promise to prevent race conditions during initialization
  if (!poolPromise) {
    poolPromise = createPool(config.get('database.connectionString')).then((newPool) => {
      pool = newPool;
      return pool;
    });
  }

  return poolPromise;
}

export async function closeDatabasePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    poolPromise = null;
  }
}

export { pool };
