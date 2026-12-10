import { strict as assert } from "node:assert";
import { test } from "node:test";

import { applyTheme, isTheme, THEME_BOOT_SCRIPT, THEMES } from "./theme.ts";

test("the theme policy supports system, light and dark", () => {
  assert.deepEqual(THEMES, ["system", "light", "dark"]);
  assert.equal(isTheme("system"), true);
  assert.equal(isTheme("light"), true);
  assert.equal(isTheme("dark"), true);
  assert.equal(isTheme("sepia"), false);
});

test("the pre-paint script only applies explicit themes", () => {
  assert.match(THEME_BOOT_SCRIPT, /t==='light'\|\|t==='dark'/);
  assert.doesNotMatch(THEME_BOOT_SCRIPT, /dataset\.theme=t;.*system/);
});

test("explicit themes set an attribute and System clears it", () => {
  const root = { dataset: {} } as HTMLElement;
  applyTheme("dark", root);
  assert.equal(root.dataset.theme, "dark");
  applyTheme("light", root);
  assert.equal(root.dataset.theme, "light");
  applyTheme("system", root);
  assert.equal(root.dataset.theme, undefined);
});
