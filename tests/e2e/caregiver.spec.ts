import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
}

test("Hindi persists independently and simulator writes nothing", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Demo Data", { exact: true }).waitFor();
  const record = () => page.evaluate(() => localStorage.getItem("frostshield_state_v1"));
  const before = await record();
  await page.getByRole("button", { name: "हिन्दी" }).click();
  await expect(page.getByRole("tab", { name: "अवलोकन" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("निगरानी", { exact: true })).toBeVisible();
  await expect(page.getByText("त्वरित शुरुआत", { exact: true })).toBeVisible();
  await expect(page.locator("footer")).toContainText("यह चिकित्सीय निदान नहीं है");
  await fits(page);
  await page.reload();
  await expect(page.getByRole("heading", { name: "आज का अवलोकन" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("frostshield_lang_v1"))).toBe("hi");
  expect(await record()).toBe(before);
  await page.getByRole("button", { name: "चेतावनी आज़माएँ" }).click();
  await page.getByRole("slider").press("End");
  await expect(page.getByText("तत्काल", { exact: true })).toBeVisible();
  await fits(page);
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await page.getByRole("button", { name: "Simulate Alert" }).click();
  const snapshot = () => page.evaluate(() => JSON.stringify(localStorage));
  const saved = await snapshot();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (this === localStorage) document.body.dataset.storageWrite = key;
      return original.call(this, key, value);
    };
  });
  await page.getByRole("button", { name: "Simulate Alert" }).click();
  const sim = page.getByRole("region", { name: "Simulate Alert" });
  await sim.getByRole("slider").fill("101.5");
  await expect(sim.getByText("Urgent", { exact: true })).toBeVisible();
  await expect(sim).toContainText("101.5°F");
  await sim.getByLabel(/Include two earlier/).check();
  await expect(sim).toContainText("Sustained elevation");
  await fits(page);
  await sim.getByRole("slider").press("Home");
  await sim.getByLabel(/Include two earlier/).uncheck();
  await sim.getByLabel("Shortness of breath").check();
  await expect(sim.getByText("Urgent", { exact: true })).toBeVisible();
  expect(await snapshot()).toBe(saved);
  expect(await page.locator("body").getAttribute("data-storage-write")).toBeNull();
});

test("profile and visit reminder downloads work offline", async ({ page, context }) => {
  await page.goto("/");
  const reminders = page.getByRole("button", { name: "Export Reminders (.ics)" });
  await expect(reminders).toHaveCount(1);
  await context.setOffline(true);
  const download = async () => {
    const pending = page.waitForEvent("download");
    await reminders.first().click();
    const file = await pending;
    expect(file.suggestedFilename()).toMatch(/\.ics$/);
    return readFile(await file.path(), "utf8");
  };
  expect((await download()).match(/COUNT=14/g)).toHaveLength(2);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByLabel(/Next Clinic Visit/).fill("2027-01-15");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(reminders).toHaveCount(2);
  expect(await download()).toContain("DTSTART;VALUE=DATE:20270115");
  await fits(page);
});
