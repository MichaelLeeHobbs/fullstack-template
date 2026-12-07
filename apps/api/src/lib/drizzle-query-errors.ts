// drizzle-orm 0.44+ wraps every failed query in DrizzleQueryError, whose message holds the SQL and
// every bound parameter (password, token and key hashes). Services pass error messages to API
// responses, logs and Sentry, so rethrow the driver's own error, as drizzle did before 0.44.
// queryWithCache is drizzle-internal; drizzle-query-errors.test.ts fails if it goes away.

import { PgPreparedQuery } from 'drizzle-orm/pg-core';
import { DrizzleQueryError } from 'drizzle-orm/errors';

type QueryWithCache = (this: unknown, ...args: unknown[]) => Promise<unknown>;
const proto = PgPreparedQuery.prototype as unknown as { queryWithCache: QueryWithCache };
const queryWithCache = proto.queryWithCache;

if (typeof queryWithCache !== 'function') {
  throw new Error('drizzle-orm no longer has PgPreparedQuery.queryWithCache; update drizzle-query-errors.ts');
}

proto.queryWithCache = async function (this: unknown, ...args: unknown[]) {
  try {
    return await queryWithCache.apply(this, args);
  } catch (e) {
    throw e instanceof DrizzleQueryError && e.cause ? e.cause : e;
  }
};
