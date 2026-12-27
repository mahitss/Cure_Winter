import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function fits(page: Page) {
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(page.viewportSize()!.width);
}

async function summary(page: Page) {
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Clinic Summary" }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
});

test("clinic questions persist, print and can be removed", async ({ page }) => {
  await summary(page);
  const question = "What should I bring to the next clinic visit?";
  await page.getByLabel(/New question/).fill(question);
  await page.getByRole("button", { name: "Add Question" }).click();
  await expect(page.getByText(question)).toBeVisible();
  await fits(page);
  await page.reload();
  await summary(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText(question)).toBeVisible();
  await expect(page.getByLabel(/New question/)).toBeHidden();
  await expect(page.locator(".questions hr")).toHaveCount(2);
  const pdf = await page.pdf({ format: "A4", preferCSSPageSize: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Remove question 1" }).click();
  await expect(page.getByText(question)).toHaveCount(0);
  await page.reload();
  await summary(page);
  await expect(page.getByText(question)).toHaveCount(0);
});

test("profile saves the next visit and shows a countdown", async ({ page }) => {
  const today = await page.evaluate(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  });
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel(/Next Clinic Visit/).fill(today);
  await fits(page);
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.locator(".visit time")).toContainText("Today");
  await page.reload();
  await expect(page.locator("dd").filter({ hasText: "Today" })).toBeVisible();
  await expect(page.locator(".visit time")).toHaveAttribute("datetime", today);
  await fits(page);
});

test("CSV download includes original readings and guarded notes", async ({ page }) => {
  await page.getByRole("tab", { name: "Symptom & Fever Log" }).click();
  await page.getByLabel(/Notes/).fill("=1+1");
  await page.getByRole("button", { name: "Add Entry" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^frostshield-logs-\d{4}-\d{2}-\d{2}\.csv$/);
  const csv = await readFile(await file.path(), "utf8");
  expect(csv).toContain("Timestamp,Temperature,Unit,Symptoms,Cycle Day,Notes\r\n");
  expect(csv).toContain('"99.7","F","fatigue"');
  expect(csv).toContain('"\'=1+1"');
  await fits(page);
});

test("manifest and cached shell support a new tab offline with saved records", async ({ page, context }) => {
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
  const manifest = await (await page.request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "FrostShield", display: "standalone", start_url: "/" });
  await expect(page.getByText("Available offline on this device")).toBeVisible();
  await summary(page);
  const question = "Can we review this offline record?";
  await page.getByLabel(/New question/).fill(question);
  await page.getByRole("button", { name: "Add Question" }).click();
  await expect(page.getByText(question)).toBeVisible();
  await page.close();
  await context.setOffline(true);
  const offline = await context.newPage();
  const response = await offline.goto("/");
  expect(response?.fromServiceWorker()).toBe(true);
  await summary(offline);
  await expect(offline.getByText(question)).toBeVisible();
  await fits(offline);
  await offline.getByRole("button", { name: "Remove question 1" }).click();
  await offline.reload();
  await summary(offline);
  await expect(offline.getByText(question)).toHaveCount(0);
});
