import { strict as assert } from "node:assert";
import { test } from "node:test";

import { calendarCells, calendarHeatmapQuery, calendarYears } from "./calendarHeatmap.ts";
import { DEFAULT_FILTER } from "./filter.ts";

test("calendar query is bounded to the selected year and active filter", () => {
  const sql = calendarHeatmapQuery({ ...DEFAULT_FILTER, minMagnitude: 6 }, 2025);
  assert.match(sql, /2025-01-01/);
  assert.match(sql, /2025-12-31/);
  assert.match(sql, /mag >= 6/);
  assert.match(sql, /Alabama/);
  assert.match(sql, /GROUP BY 1 ORDER BY 1/);
});

test("calendar cells place leap days and scale activity levels", () => {
  const cells = calendarCells(2024, [
    { day: "2024-02-29", events: 1, strongest: 5, median_depth: 10 },
    { day: "2024-03-01", events: 16, strongest: 7, median_depth: 20 },
  ]);
  assert.equal(cells.length, 366);
  assert.equal(cells.find((cell) => cell.day === "2024-02-29")?.level, 1);
  assert.equal(cells.find((cell) => cell.day === "2024-03-01")?.level, 4);
});

test("calendar years run newest first from the catalogue start", () => {
  const years = calendarYears(2026);
  assert.deepEqual(years.slice(0, 3), [2026, 2025, 2024]);
  assert.equal(years.at(-1), 2000);
});
