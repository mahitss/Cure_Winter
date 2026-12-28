import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { createSeededState, STORAGE_KEY } from "../../src/lib/storage";

const tab = (page: Page, name: string) => page.getByRole("tab", { name, exact: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test("guide jumps to all three views and stays dismissed across tab changes", async ({ page }) => {
  await page.goto("/");
  const guide = page.getByRole("region", { name: "Quick Start" });
  await expect(guide).toBeVisible();
  const toggle = button(page, "Quick Start");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(guide.getByRole("list")).toBeHidden();
  await expect(page.locator(".alertActions > button:visible")).toHaveCount(2);
  if (page.viewportSize()!.width === 1440) {
    await expect(page.locator(".plot").first()).toBeInViewport({ ratio: 1 });
  }
  await fits(page);
  for (const [jump, view] of [
    ["Log", "Symptom & Fever Log"], ["Checklist", "Winter Safety Checklist"], ["Summary", "Clinic Summary"],
  ]) {
    await toggle.click();
    await guide.getByRole("button", { name: jump, exact: true }).click();
    await expect(tab(page, view)).toHaveAttribute("aria-selected", "true");
    await tab(page, "Overview").click();
  }
  await toggle.click();
  await button(page, "Dismiss Quick Start").click();
  await expect(guide).toHaveCount(0);
  await tab(page, "Clinic Summary").click();
  await tab(page, "Overview").click();
  await expect(guide).toHaveCount(0);
  await fits(page);
});

test("alert, symptom and text filters preserve complete CSV history", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
  await tab(page, "Symptom & Fever Log").click();
  await expect(page.getByText("Showing 3 of 3 entries")).toBeVisible();
  await button(page, "Watch & Urgent").click();
  await expect(page.getByText("Showing 1 of 3 entries")).toBeVisible();
  await expect(page.getByRole("table")).toContainText("99.7°F");
  const search = page.getByRole("searchbox");
  await search.fill("GLOVES");
  await expect(page.getByText("No entries match these filters.")).toBeVisible();
  await button(page, "All").click();
  await expect(page.getByRole("table")).toContainText("98.9°F");
  await button(page, "Cold sensitivity").click();
  await search.fill("cold sensitivity");
  await expect(page.getByText("Showing 1 of 3 entries")).toBeVisible();
  await fits(page);
  const download = page.waitForEvent("download");
  await button(page, "Export CSV · All entries").click();
  const csv = await readFile(await (await download).path(), "utf8");
  expect(csv.trim().split("\r\n")).toHaveLength(4);
  await button(page, "Clear filters").click();
  await expect(search).toHaveValue("");
  await expect(button(page, "Cold sensitivity")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Showing 3 of 3 entries")).toBeVisible();
  await fits(page);
});

test("overdue checklist resets on load and persists a custom item and previous counts", async ({ page }) => {
  const state = createSeededState();
  state.checklistDate = "2025-01-01";
  state.seeded = false;
  state.checklist.push({ ...state.checklist[0], id: "custom-mittens", label: "Pack mittens" });
  await page.addInitScript(({ key, data }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data));
  }, { key: STORAGE_KEY, data: state });
  await page.goto("/");
  await expect(page.getByText("0/6", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Quick Start" })).toHaveCount(0);
  await tab(page, "Winter Safety Checklist").click();
  await expect(page.getByText("Previous day (2025-01-01): 3/6 completed")).toBeVisible();
  const task = page.getByRole("checkbox", { name: "Pack mittens" });
  await expect(task).not.toBeChecked();
  await task.check();
  await page.reload();
  await expect(page.getByText("1/6", { exact: true })).toBeVisible();
  await tab(page, "Winter Safety Checklist").click();
  await expect(task).toBeChecked();
  await fits(page);
});

test("open checklist rolls at local midnight and does not reset again", async ({ page }) => {
  const beforeMidnight = await page.evaluate(() => new Date(2026, 11, 31, 23, 59, 40).getTime());
  await page.clock.install({ time: beforeMidnight });
  await page.goto("/");
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
  await tab(page, "Winter Safety Checklist").click();
  const task = page.getByRole("checkbox", { name: "Check the air filter" });
  await task.check();
  await expect(page.getByText("3 of 5 completed")).toBeVisible();
  await page.clock.fastForward(21_000);
  await expect(page.getByText("Previous day (2026-12-31): 3/5 completed")).toBeVisible();
  await expect(task).not.toBeChecked();
  await task.check();
  await page.clock.fastForward(60_000);
  await expect(task).toBeChecked();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).checklistDate, STORAGE_KEY))
    .toBe("2027-01-01");
});

test("rollover quota failure keeps the prior snapshot until retry", async ({ page }) => {
  const state = createSeededState();
  state.checklistDate = "2025-02-01";
  await page.addInitScript(({ key, data }) => {
    localStorage.setItem(key, JSON.stringify(data));
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) {
        Storage.prototype.setItem = write;
        throw new DOMException("Quota exceeded", "QuotaExceededError");
      }
      write.call(this, name, value);
    };
  }, { key: STORAGE_KEY, data: state });
  await page.goto("/");
  await expect(page.getByText(/Save failed/)).toBeVisible();
  const snapshot = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  expect((await snapshot()).checklistDate).toBe("2025-02-01");
  await button(page, "Retry save").click();
  await expect(page.getByText(/Save failed/)).toBeHidden();
  expect((await snapshot()).previousChecklistSummary).toEqual({ date: "2025-02-01", completed: 2, total: 5 });
});
