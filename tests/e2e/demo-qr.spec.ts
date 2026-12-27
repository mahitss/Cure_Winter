import { expect, test, type Page } from "@playwright/test";

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test("demo switches to urgent, previews a real snapshot and disappears for personal data", async ({ page }) => {
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Urgent Spike").click();
  await expect(page.getByRole("tabpanel").locator('[aria-live="assertive"]')).toContainText("101.6°F");
  await expect(page.getByText(/Pattern Insight · Sustained elevation/)).toBeVisible();
  await fits(page);
  const initial = page.url();
  await button("Preview Handoff").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Read-only caregiver handoff")).toBeVisible();
  await expect(dialog.getByRole("table")).toContainText("Chills");
  await expect(dialog.locator("svg[aria-label='Encrypted handoff QR code']")).toBeVisible();
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(page.url()).toBe(initial);
  await fits(page);
  await button("Close preview").click();
  await button("Watch (Default)").click();
  await expect(page.getByText("Watch", { exact: true })).toBeVisible();
  await button("Clear Data").click();
  await button("Confirm Clear Data").click();
  await expect(page.getByRole("region", { name: "Demo scenarios" })).toHaveCount(0);
  await fits(page);
});

test("shift note is snapshot-only and QR refresh requires explicit regeneration", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Clinic Summary" }).click();
  const note = page.getByLabel(/Shift handover/);
  const saved = () => page.evaluate(() => localStorage.getItem("frostshield_state_v1"));
  const before = await saved();
  await note.fill("Warm broth given at 10 PM");
  await page.getByRole("button", { name: "Create encrypted link" }).click();
  const code = page.getByRole("img", { name: "Encrypted handoff QR code" });
  await expect(code).toBeVisible();
  const url = await page.getByLabel("Encrypted caregiver link").inputValue();
  await fits(page);
  await note.fill("New shift");
  await expect(code).toHaveCount(0);
  expect(await saved()).toBe(before);
  await page.goto(url);
  await expect(page.getByText("Warm broth given at 10 PM")).toBeVisible();
  await fits(page);
});
