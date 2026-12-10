// Run with: npm test
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { checkFilter, parseReply } from "./check.ts";

const REGIONS = ["Philippines", "Japan", "Tonga"];
const TODAY = "2026-12-09";

test("a good answer becomes a filter, matching region case-insensitively", () => {
  const r = checkFilter({ region: "philippines", min_magnitude: 6, from: "2021-12-09", to: null }, REGIONS, TODAY);
  assert.deepEqual(r, { ok: true, filter: { region: "Philippines", minMagnitude: 6, from: "2021-12-09", to: null } });
});

test("unknown regions, bad dates and impossible magnitudes are reported", () => {
  const r = checkFilter({ region: "Manila", min_magnitude: 12, from: "2026-02-30", to: "2020-01-01" }, REGIONS, TODAY);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.problems.length, 3);
});

test("from after to is refused", () => {
  const r = checkFilter({ from: "2024-01-01", to: "2023-01-01" }, REGIONS, TODAY);
  assert.deepEqual(r, { ok: false, problems: ["from is after to"] });
});

test("dates outside the catalogue are trimmed, small magnitudes rise to 4.5", () => {
  const r = checkFilter({ from: "1990-01-01", to: "2030-01-01", min_magnitude: 3 }, REGIONS, TODAY);
  assert.deepEqual(r, { ok: true, filter: { region: null, minMagnitude: 4.5, from: null, to: null } });
});

test("replies with words around the JSON still parse", () => {
  assert.deepEqual(parseReply('Sure! {"region": "Japan"} Hope that helps.'), { region: "Japan" });
  assert.equal(parseReply("no json here"), null);
});
