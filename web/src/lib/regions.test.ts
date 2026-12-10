import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  agentRegions,
  pickerRegions,
  regionMatches,
  regionMembers,
  regionSqlPredicate,
  UNITED_STATES_REGION,
} from "./regions.ts";

test("the virtual United States region groups states but not territories", () => {
  const members = regionMembers(UNITED_STATES_REGION);
  assert.equal(members?.length, 51);
  assert.equal(regionMatches(UNITED_STATES_REGION, "Alaska"), true);
  assert.equal(regionMatches(UNITED_STATES_REGION, "California"), true);
  assert.equal(regionMatches(UNITED_STATES_REGION, "Guam"), false);
  assert.equal(regionMatches("Japan", "Japan"), true);
});

test("region predicates distinguish virtual groups from catalogue regions", () => {
  assert.match(regionSqlPredicate(UNITED_STATES_REGION), /^region IN/);
  assert.match(regionSqlPredicate(UNITED_STATES_REGION), /'Hawaii'/);
  assert.equal(regionSqlPredicate("Japan"), "region = 'Japan'");
});

test("the picker keeps the U.S. first and omits small regions", () => {
  assert.deepEqual(
    pickerRegions([
      { region: "Japan", n: 1000 },
      { region: "American Samoa", n: 26 },
    ]),
    [UNITED_STATES_REGION, "Japan"],
  );
  assert.deepEqual(agentRegions([{ region: "Japan", n: 1000 }]), [UNITED_STATES_REGION, "Japan"]);
});
