// ===========================================
// Database Connection
// ===========================================

import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { config } from '../config/index.js';
import * as schema from '../db/schema/index.js';
import logger from './logger.js';
import { Sentry, sentryEnabled } from './sentry.js';
import './drizzle-query-errors.js';

const pool = new pg.Pool({
  connectionString: config.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  logger.error({ error: err.message }, 'Unexpected database pool error');
  if (sentryEnabled) Sentry.captureException(err);
});

export { pool };

export const db = drizzle(pool, { schema });

export default db;
