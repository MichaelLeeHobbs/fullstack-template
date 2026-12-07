import { describe, it, expect } from 'vitest';
import { PgPreparedQuery } from 'drizzle-orm/pg-core';
import './drizzle-query-errors.js';

type QueryWithCache = (
  this: unknown,
  queryString: string,
  params: unknown[],
  query: () => Promise<unknown>,
) => Promise<unknown>;

describe('drizzle query errors', () => {
  it('rethrows the driver error so SQL and bound parameters stay out of the message', async () => {
    const driverError = Object.assign(new Error('duplicate key value violates unique constraint'), {
      code: '23505',
    });
    const queryWithCache = (PgPreparedQuery.prototype as unknown as { queryWithCache: QueryWithCache })
      .queryWithCache;

    const failed = queryWithCache.call(
      {},
      'insert into "users" ("password_hash") values ($1)',
      ['$argon2id$secret-hash'],
      () => Promise.reject(driverError),
    );

    await expect(failed).rejects.toBe(driverError);
  });
});
