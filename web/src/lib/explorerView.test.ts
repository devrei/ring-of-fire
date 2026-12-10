import { strict as assert } from "node:assert";
import { test } from "node:test";

import { DEFAULT_EXPLORER_VIEW, EXPLORER_VIEWS, isExplorerView } from "./explorerView.ts";

test("the recruiter-facing explorer defaults to the feed", () => {
  assert.equal(DEFAULT_EXPLORER_VIEW, "feed");
  assert.deepEqual(EXPLORER_VIEWS, ["map", "feed"]);
});

test("only configured explorer views are accepted", () => {
  assert.equal(isExplorerView("map"), true);
  assert.equal(isExplorerView("feed"), true);
  assert.equal(isExplorerView("table"), false);
});
