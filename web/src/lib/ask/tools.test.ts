// Run with: npm test
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { runTool, summarise, type ToolEnv } from "./tools.ts";

test("summarise finds the busiest and quietest group, wherever they are in the list", () => {
  const rows = [
    { year: 2022, earthquakes: 430 },
    { year: 2023, earthquakes: 790 },
    { year: 2026, earthquakes: 621 },
  ];
  assert.deepEqual(summarise(rows), { total: 1841, busiest: rows[1], quietest: rows[0] });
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

test("show_on_map passes the checked filter to the page", async () => {
  const shown: unknown[] = [];
  await runTool("show_on_map", { region: "philippines", min_magnitude: 6 }, env([], shown));
  assert.deepEqual(shown, [{ region: "Philippines", minMagnitude: 6, from: null, to: null }]);
});
