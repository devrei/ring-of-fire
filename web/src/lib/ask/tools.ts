// The agent's tools. The model can only act through these four, and every
// argument passes the same checker as the filter form before any SQL runs.
// Results go back to the model as JSON, so every number in its answer comes
// from the real data, not from its memory.

import { CATALOGUE_START, filterWhere, type Filter } from "../filter.ts";
import { checkFilter, type AiFilter } from "./check.ts";

export type ToolSpec = { name: string; description: string; parameters: Record<string, unknown> };

const filterProps = {
  region: { type: ["string", "null"], description: "A region name from the list in the instructions, or null for the whole world." },
  min_magnitude: { type: ["number", "null"], description: "Smallest magnitude to include (the data starts at 4.5)." },
  from: { type: ["string", "null"], description: "First day, YYYY-MM-DD, or null for the start of the data (2000-01-01)." },
  to: { type: ["string", "null"], description: "Last day, YYYY-MM-DD, or null for today." },
};

export const TOOLS: ToolSpec[] = [
  {
    name: "count_earthquakes",
    description: "Count earthquakes matching a filter, grouped by year, month or region (the 25 largest regions, with a summary of all), or one total.",
    parameters: {
      type: "object",
      properties: { ...filterProps, group_by: { type: "string", enum: ["none", "year", "month", "region"] } },
      required: ["group_by"],
    },
  },
  {
    name: "strongest_earthquakes",
    description: "The strongest earthquakes matching a filter, with date (UTC), magnitude, depth in km and place.",
    parameters: {
      type: "object",
      properties: { ...filterProps, limit: { type: "integer", minimum: 1, maximum: 10 } },
      required: ["limit"],
    },
  },
  {
    name: "human_impact",
    description:
      "Deaths, damage (millions of US dollars) and whether a tsunami followed, for the 10 strongest earthquakes since 2000 only (NOAA). No other quakes have impact data here.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "show_on_map",
    description: "Change what the page shows (map, charts and tables) to this filter. Call it once with the view that best answers the question.",
    parameters: { type: "object", properties: filterProps },
  },
];

export type ToolEnv = {
  regions: string[];
  today: string;
  query: <T>(sql: string) => Promise<T[]>;
  impact: () => Promise<unknown>;
  show: (f: Filter) => void;
};

export type ToolOutcome = { ok: boolean; result: unknown };

function asFilter(args: AiFilter, env: ToolEnv): Filter {
  const r = checkFilter(args, env.regions, env.today);
  if (!r.ok) throw new ToolError(r.problems.join("; "));
  return r.filter;
}

export class ToolError extends Error {}

type CountRow = Record<string, number | string>;

/** Busiest and quietest groups and the total, computed here rather than by the model. */
export function summarise(rows: CountRow[]): { total: number; busiest: CountRow | null; quietest: CountRow | null } {
  let busiest: CountRow | null = null;
  let quietest: CountRow | null = null;
  let total = 0;
  for (const r of rows) {
    const n = Number(r.earthquakes);
    total += n;
    if (!busiest || n > Number(busiest.earthquakes)) busiest = r;
    if (!quietest || n < Number(quietest.earthquakes)) quietest = r;
  }
  return { total, busiest, quietest };
}

/** How many region groups go back to the model; the summary still covers them all. */
const REGION_ROWS = 25;

/**
 * Every year or month from `from` to `to` (YYYY-MM-DD), with 0 where the
 * database returned no row, so the quietest period can be an empty one.
 */
export function fillPeriods(rows: CountRow[], group: "year" | "month", from: string, to: string): CountRow[] {
  const counts = new Map(rows.map((r) => [String(r[group]), r.earthquakes]));
  const filled: CountRow[] = [];
  let year = Number(from.slice(0, 4));
  let month = group === "year" ? 1 : Number(from.slice(5, 7));
  const lastYear = Number(to.slice(0, 4));
  const lastMonth = group === "year" ? 1 : Number(to.slice(5, 7));
  while (year < lastYear || (year === lastYear && month <= lastMonth)) {
    const key = group === "year" ? String(year) : `${year}-${String(month).padStart(2, "0")}`;
    filled.push({ [group]: group === "year" ? year : key, earthquakes: counts.get(key) ?? 0 });
    if (group === "year" || month === 12) {
      year++;
      month = 1;
    } else {
      month++;
    }
  }
  return filled;
}

/** Run one tool call. Problems come back as { ok: false } with a reason the model can act on. */
export async function runTool(name: string, args: Record<string, unknown>, env: ToolEnv): Promise<ToolOutcome> {
  try {
    switch (name) {
      case "count_earthquakes": {
        const f = asFilter(args, env);
        const group = args.group_by;
        const where = filterWhere(f);
        if (group === "none" || group === undefined) {
          return { ok: true, result: await env.query(`SELECT count(*) AS earthquakes FROM quakes ${where}`) };
        }
        const key = { year: "year(time)", month: "strftime(time, '%Y-%m')", region: "region" }[String(group)];
        if (!key) throw new ToolError('group_by must be "none", "year", "month" or "region"');
        const order = group === "region" ? "earthquakes DESC" : "1";
        const found = await env.query<CountRow>(
          `SELECT ${key} AS ${group}, count(*) AS earthquakes FROM quakes ${where} GROUP BY 1 ORDER BY ${order}`,
        );
        // The tool does the arithmetic (busiest, quietest, total) so the model
        // only has to read it: models misread long lists more often than you'd think.
        // The summary covers every group, even when only some rows go back.
        if (group === "region") {
          return { ok: true, result: { ...summarise(found), regions: found.length, rows: found.slice(0, REGION_ROWS) } };
        }
        const rows = fillPeriods(found, group as "year" | "month", f.from ?? CATALOGUE_START, f.to ?? env.today);
        return { ok: true, result: { ...summarise(rows), rows } };
      }
      case "strongest_earthquakes": {
        const f = asFilter(args, env);
        const limit = Math.min(10, Math.max(1, Math.floor(Number(args.limit ?? 10)) || 10));
        return {
          ok: true,
          result: await env.query(`
            SELECT strftime(time, '%Y-%m-%d') AS date_utc, mag AS magnitude, depth_km, place, region
            FROM quakes ${filterWhere(f)} ORDER BY mag DESC, time LIMIT ${limit}`),
        };
      }
      case "human_impact":
        return { ok: true, result: await env.impact() };
      case "show_on_map": {
        const f = asFilter(args, env);
        env.show(f);
        return { ok: true, result: "The page now shows this view." };
      }
      default:
        throw new ToolError(`there is no tool called ${name}`);
    }
  } catch (e) {
    return { ok: false, result: e instanceof ToolError ? e.message : `tool failed: ${String(e)}` };
  }
}
