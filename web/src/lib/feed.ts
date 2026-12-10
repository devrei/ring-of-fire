import { type Filter, filterWhere } from "./filter.ts";

export const FEED_PAGE_SIZE = 20;

/** Build the newest-first feed query; the validated number is the only interpolated non-filter value. */
export function earthquakeFeedQuery(filter: Filter, limit: number): string {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError("Feed limit must be a positive integer");
  return `
    SELECT id, strftime(time, '%Y-%m-%dT%H:%M:%SZ') AS occurred,
           mag, depth_km AS depth, place, region, count(*) OVER () AS total
    FROM quakes ${filterWhere(filter)}
    ORDER BY time DESC LIMIT ${limit}
  `;
}
