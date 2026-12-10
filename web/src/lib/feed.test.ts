import { strict as assert } from "node:assert";
import { test } from "node:test";

import { earthquakeFeedQuery, FEED_PAGE_SIZE } from "./feed.ts";
import { DEFAULT_FILTER, WORLD } from "./filter.ts";

test("the feed query is newest-first, counted and paginated", () => {
  const sql = earthquakeFeedQuery(WORLD, FEED_PAGE_SIZE);
  assert.match(sql, /count\(\*\) OVER \(\) AS total/);
  assert.match(sql, /ORDER BY time DESC LIMIT 20/);
});

test("the default feed query includes the grouped U.S. filter", () => {
  const sql = earthquakeFeedQuery(DEFAULT_FILTER, 40);
  assert.match(sql, /region IN/);
  assert.match(sql, /'Alaska'/);
  assert.match(sql, /LIMIT 40/);
});

test("feed limits cannot inject SQL or create empty pages", () => {
  assert.throws(() => earthquakeFeedQuery(WORLD, 0), RangeError);
  assert.throws(() => earthquakeFeedQuery(WORLD, Number.NaN), RangeError);
  assert.throws(() => earthquakeFeedQuery(WORLD, 1.5), RangeError);
});
