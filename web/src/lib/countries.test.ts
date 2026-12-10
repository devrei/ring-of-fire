import { strict as assert } from "node:assert";
import { test } from "node:test";

import { COUNTRIES, countryByCode, countryFlag, countryName, countrySqlPredicate, countrySummaryQuery } from "./countries.ts";

test("country routes use unique canonical ISO alpha-2 codes", () => {
  const codes = COUNTRIES.map((country) => country.code);
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(codes.every((code) => /^[A-Z]{2}$/.test(code)), true);
  assert.equal(countryByCode("jp")?.regions[0], "Japan");
  assert.equal(countryByCode("SU"), undefined);
});

test("composite countries group state and historical region labels", () => {
  assert.equal(countryByCode("US")?.regions.includes("Alaska"), true);
  assert.deepEqual(countryByCode("MM")?.regions, ["Myanmar", "Burma (Myanmar)", "Burma"]);
  assert.match(countrySqlPredicate(countryByCode("MM")!), /'Myanmar'.*'Burma \(Myanmar\)'/);
  assert.match(countrySummaryQuery(countryByCode("JP")!), /median\(depth_km\).*region IN \('Japan'\)/s);
});

test("country names are localized from their ISO codes", () => {
  assert.equal(countryName("JP", "en"), "Japan");
  assert.equal(countryName("JP", "ko"), "일본");
  assert.equal(countryName("US", "es"), "Estados Unidos");
});

test("country flags are derived from canonical ISO codes", () => {
  assert.equal(countryFlag("JP"), "🇯🇵");
  assert.equal(countryFlag("us"), "🇺🇸");
  assert.equal(countryFlag("Japan"), "");
});
