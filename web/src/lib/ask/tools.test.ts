// Run with: npm test
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { fillPeriods, runTool, summarise, type ToolEnv } from "./tools.ts";

test("summarise finds the busiest and quietest group, wherever they are in the list", () => {
  const rows = [
    { year: 2022, earthquakes: 430 },
    { year: 2023, earthquakes: 790 },
    { year: 2026, earthquakes: 621 },
  ];
  assert.deepEqual(summarise(rows), { total: 1841, busiest: rows[1], quietest: rows[0] });
});

test("empty years and months count as zero, so they can be the quietest", () => {
  const years = fillPeriods([{ year: 2001, earthquakes: 5 }, { year: 2003, earthquakes: 2 }], "year", "2001-06-01", "2003-02-01");
  assert.deepEqual(years, [{ year: 2001, earthquakes: 5 }, { year: 2002, earthquakes: 0 }, { year: 2003, earthquakes: 2 }]);
  assert.deepEqual(summarise(years).quietest, { year: 2002, earthquakes: 0 });

  const months = fillPeriods([{ month: "2025-12", earthquakes: 3 }], "month", "2025-11-15", "2026-01-02");
  assert.deepEqual(months.map((m) => [m.month, m.earthquakes]), [["2025-11", 0], ["2025-12", 3], ["2026-01", 0]]);
});

const env = (sqls: string[], shown: unknown[]): ToolEnv => ({
  regions: ["Philippines"],
  today: "2026-12-09",
  query: async <T,>(sql: string) => {
    sqls.push(sql);
    return [] as T[];
  },
  impact: async () => ({}),
  show: (f) => shown.push(f),
});

test("bad arguments never reach the database", async () => {
  const sqls: string[] = [];
  const out = await runTool("count_earthquakes", { region: "Atlantis", group_by: "year" }, env(sqls, []));
  assert.equal(out.ok, false);
  assert.match(String(out.result), /Atlantis/);
  assert.equal(sqls.length, 0);
});

test("unknown tools and group_by values are refused", async () => {
  assert.equal((await runTool("drop_table", {}, env([], []))).ok, false);
  assert.equal((await runTool("count_earthquakes", { group_by: "planet" }, env([], []))).ok, false);
});

test("region counts summarise every region but return only the busiest 25", async () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ region: `R${i}`, earthquakes: 30 - i }));
  const e = { ...env([], []), query: async <T,>() => many as T[] };
  const out = await runTool("count_earthquakes", { group_by: "region" }, e);
  const result = out.result as { rows: unknown[]; regions: number; quietest: unknown };
  assert.equal(result.rows.length, 25);
  assert.equal(result.regions, 30);
  assert.deepEqual(result.quietest, { region: "R29", earthquakes: 1 });
});

test("show_on_map passes the checked filter to the page", async () => {
  const shown: unknown[] = [];
  await runTool("show_on_map", { region: "philippines", min_magnitude: 6 }, env([], shown));
  assert.deepEqual(shown, [{ region: "Philippines", minMagnitude: 6, from: null, to: null }]);
});
