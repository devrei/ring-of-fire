// Run with: node --test --experimental-strip-types src/lib/names.test.ts
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { formatDateTime, placeName, regionName } from "./names.ts";

const ko: Record<string, string> = { near: "{country} {town} {dir}쪽 {km}km", pair: "{country} {rest}", "dirs.SW": "남서" };
const t = (key: string, v: Record<string, string> = {}) => ko[key].replace(/\{(\w+)\}/g, (_, k) => v[k]);

test("countries are translated, sea areas are not", () => {
  assert.equal(regionName("Philippines", "ko"), "필리핀");
  assert.equal(regionName("Turkey", "es"), "Turquía");
  assert.equal(regionName("South Sandwich Islands region", "ko"), "South Sandwich Islands region");
  assert.equal(regionName("Philippines", "en"), "Philippines");
});

test("place descriptions keep the town name", () => {
  assert.equal(placeName("25 km SW of Kablalan, Philippines", "ko", t), "필리핀 Kablalan 남서쪽 25km");
  assert.equal(placeName("Mindanao, Philippines", "ko", t), "필리핀 Mindanao");
  assert.equal(placeName("Fiji region", "ko", t), "Fiji region");
  assert.equal(placeName("2010 Maule, Chile Earthquake", "ko", t), "2010 Maule, Chile Earthquake");
});

test("catalogue timestamps are formatted in UTC", () => {
  assert.match(formatDateTime("2025-01-02T03:04:00Z", "en-US"), /Jan 2, 2025/);
  assert.match(formatDateTime("2025-01-02T03:04:00Z", "en-US"), /03:04 AM UTC/);
});
