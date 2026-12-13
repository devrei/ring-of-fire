import { expect, test } from "@playwright/test";

const BASE = process.env.BASE_PATH ?? "";
const url = (path: string) => `${BASE}${path}`;

test("the recruiter entry leads to the localized explorer", async ({ page }) => {
  await page.goto(url("/"));
  await expect(page.getByRole("heading", { level: 1, name: "See where the Earth moves." })).toBeVisible();

  await page.goto(url("/en/"));
  await expect(page.getByRole("heading", { level: 1, name: "Ring of Fire" })).toBeVisible();
});

test("the AI drawer clears old keys and bounds every free-text field", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ringfire.ai", JSON.stringify({ key: "old-secret" })));
  await page.goto(url("/en/"));
  await page.getByRole("button", { name: "Ask agent" }).click();
  await expect(page.getByRole("dialog", { name: "Ask the earthquake agent" })).toBeVisible();

  await expect(page.getByRole("textbox", { name: "Ask the earthquake agent" })).toHaveAttribute("maxlength", "100");
  await expect(page.getByLabel("API key")).toHaveAttribute("maxlength", "256");
  await expect(page.getByLabel("Model")).toHaveAttribute("maxlength", "128");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("ringfire.ai"))).toBeNull();
});
