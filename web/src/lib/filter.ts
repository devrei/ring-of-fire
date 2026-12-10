// What the page is showing: one region (or the world), a minimum magnitude
// and a date range. The region picker, the chips and the AI question box all
// produce one of these; every chart and the map read it.

import { sqlText } from "./sql.ts";
import { regionSqlPredicate, UNITED_STATES_REGION } from "./regions.ts";

export type Filter = {
  region: string | null;
  minMagnitude: number;
  from: string | null; // "YYYY-MM-DD", inclusive
  to: string | null; // "YYYY-MM-DD", inclusive
};

export const CATALOGUE_MIN_MAG = 4.5; // the smallest quakes we downloaded
export const CATALOGUE_START = "2000-01-01";

export const WORLD: Filter = { region: null, minMagnitude: CATALOGUE_MIN_MAG, from: null, to: null };
export const DEFAULT_FILTER: Filter = { ...WORLD, region: UNITED_STATES_REGION };

export function isWorld(f: Filter): boolean {
  return !f.region && f.minMagnitude <= CATALOGUE_MIN_MAG && !f.from && !f.to;
}

/**
 * SQL conditions for a filter; `skipRegion` for charts that compare regions.
 * The map applies the same rules in its own form (inside() in QuakeMap.tsx).
 */
export function filterWhere(f: Filter, opts: { skipRegion?: boolean } = {}): string {
  const parts: string[] = [];
  if (f.region && !opts.skipRegion) {
    parts.push(regionSqlPredicate(f.region));
  }
  if (f.minMagnitude > CATALOGUE_MIN_MAG) parts.push(`mag >= ${Number(f.minMagnitude)}`);
  if (f.from) parts.push(`time >= ${sqlText(f.from)}::TIMESTAMPTZ`);
  if (f.to) parts.push(`time < (${sqlText(f.to)}::DATE + 1)::TIMESTAMPTZ`);
  return parts.length ? `WHERE ${parts.join(" AND ")}` : "";
}
