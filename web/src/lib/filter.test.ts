import { strict as assert } from "node:assert";
import { test } from "node:test";

import { DEFAULT_FILTER, filterWhere, WORLD } from "./filter.ts";
import { UNITED_STATES_REGION } from "./regions.ts";

test("the recruiter-facing default groups USGS state regions", () => {
  assert.equal(DEFAULT_FILTER.region, UNITED_STATES_REGION);
  const where = filterWhere(DEFAULT_FILTER);
  assert.match(where, /region IN/);
  assert.match(where, /'Alaska'/);
  assert.match(where, /'California'/);
  assert.match(where, /'Hawaii'/);
});

test("the world filter remains available", () => {
  assert.equal(filterWhere(WORLD), "");
});
