import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  countryExportQuery,
  earthquakeExportQuery,
  exportFilename,
  type ExportRow,
  rowsToCsv,
  rowsToJson,
  rowsToTsv,
} from "./export.ts";
import { countryByCode } from "./countries.ts";
import { DEFAULT_FILTER, WORLD } from "./filter.ts";

const row: ExportRow = {
  id: "us-1",
  occurred: "2026-12-10T01:02:03Z",
  magnitude: 5.2,
  depth_km: 10,
  region: "Alaska",
  place: '10 km N of "Test", Alaska',
  latitude: 60,
  longitude: -150,
};

test("export queries share filters and only accept safe limits", () => {
  assert.match(earthquakeExportQuery(DEFAULT_FILTER, 50), /region IN/);
  assert.match(earthquakeExportQuery(DEFAULT_FILTER, 50), /ORDER BY time DESC LIMIT 50/);
  assert.doesNotMatch(earthquakeExportQuery(WORLD), /LIMIT|AS total/);
  assert.throws(() => earthquakeExportQuery(WORLD, 0), RangeError);
  assert.throws(() => earthquakeExportQuery(WORLD, 1.5), RangeError);
  assert.match(countryExportQuery(countryByCode("MM")!, 50), /'Myanmar'.*'Burma \(Myanmar\)'/);
});

test("CSV, TSV and JSON exports preserve columns and escape content", () => {
  const csv = rowsToCsv([row]);
  assert.match(csv, /^id,occurred,magnitude,depth_km,region,place,latitude,longitude/);
  assert.match(csv, /"10 km N of ""Test"", Alaska"/);
  assert.match(rowsToTsv([row]), /us-1\t2026-12-10T01:02:03Z/);
  assert.deepEqual(JSON.parse(rowsToJson([row])), [row]);
});

test("CSV protects spreadsheet users from formula injection", () => {
  assert.match(rowsToCsv([{ ...row, place: "=IMPORTXML()" }]), /'=IMPORTXML/);
  assert.match(rowsToTsv([{ ...row, place: "-1+1" }]), /'-1\+1/);
});

test("negative numbers export as numbers, not as protected text", () => {
  const south = { ...row, latitude: -33.4, longitude: -70.6, depth_km: -1.2 };
  assert.match(rowsToCsv([south]), /,-1\.2,.*,-33\.4,-70\.6$/m);
  assert.match(rowsToTsv([south]), /\t-33\.4\t-70\.6$/m);
});

test("export filenames are stable and filesystem-safe", () => {
  assert.equal(exportFilename("United States", "csv", "2026-12-10"), "earthquakes-united-states-2026-12-10.csv");
});
