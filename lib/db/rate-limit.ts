import { sql } from "drizzle-orm";
import { getDb } from "./index";
import { rateLimit } from "./schema";

export type RateLimitRule = { windowSeconds: number; max: number };

/**
 * Counts one request against a limit and says whether it is allowed.
 * One statement, so two requests arriving together cannot both slip through.
 *
 * For these rows `last_request` holds the time the current window started.
 */
export async function consumeRateLimit(key: string, rule: RateLimitRule): Promise<boolean> {
  const now = Date.now();
  const windowStart = now - rule.windowSeconds * 1000;
  const rowKey = `gramzi:${key}`;

  const rows = await getDb()
    .insert(rateLimit)
    .values({ id: crypto.randomUUID(), key: rowKey, count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${rateLimit.lastRequest} < ${windowStart} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: sql`case when ${rateLimit.lastRequest} < ${windowStart} then ${now} else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({ count: rateLimit.count });

  return (rows[0]?.count ?? 1) <= rule.max;
}
