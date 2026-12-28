import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const tab = (page: Page, name: string) => page.getByRole("tab", { name, exact: true });

async function fits(page: Page) {
  const width = page.viewportSize()!.width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
});

test("Quick Log previews before saving and completes a sustained elevation", async ({ page }, testInfo) => {
  if (testInfo.project.name === "desktop-1440") await page.setViewportSize({ width: 1280, height: 800 });
  await tab(page, "Symptom & Fever Log").click();
  const quick = page.getByRole("textbox", { name: "Quick Log" });
  const save = page.getByRole("button", { name: "Add Entry" });
  const stored = () => page.evaluate(() => localStorage.getItem("frostshield_state_v1"));
  await quick.fill("100F 45m ago");
  await quick.press("Enter");
  await expect(page.getByText("Showing 3 of 3 entries")).toBeVisible();
  await save.click();
  await expect(page.getByText("Showing 4 of 4 entries")).toBeVisible();
  const before = await stored();
  await quick.fill("102.1 fever, chills 30m ago");
  await page.getByRole("button", { name: "Parse", exact: true }).click();
  await expect(page.getByLabel("Temperature (°F)")).toHaveValue("102.1");
  await expect(page.getByRole("checkbox", { name: "Chills" })).toBeChecked();
  await expect(page.getByText("Parsed: 102.1°F · chills · 30m ago — review & save")).toBeVisible();
  expect(await stored()).toBe(before);
  await fits(page);
  await save.click();
  await expect(page.getByText("Showing 5 of 5 entries")).toBeVisible();
  await expect(page.getByRole("table")).toContainText("102.1°F");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("frostshield_state_v1")!).logs[0].timestamp);
  expect(Math.abs(Date.now() - Date.parse(saved) - 1800000)).toBeLessThan(60000);
  await tab(page, "Overview").click();
  await expect(page.getByRole("group", { name: "Pattern Insight" })).toContainText("Sustained elevation");
  await fits(page);
});

test("trend, threshold lines and clipboard work on overview and summary", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  for (const view of ["Overview", "Clinic Summary"]) {
    await tab(page, view).click();
    const chart = page.getByRole("img", { name: /Temperature trend/ });
    await expect(chart).toBeVisible();
    await expect(chart.locator("circle")).toHaveCount(3);
    const points = chart.locator("circle");
    const strip = page.locator(".readingStrip");
    await points.first().hover();
    await expect(strip).toContainText("98.4°F");
    await points.nth(1).focus();
    await expect(strip).toContainText("98.9°F");
    await page.keyboard.press("Tab");
    await expect(points.last()).toBeFocused();
    await expect(points.last()).toHaveAccessibleName(/99\.7°F at .+, Watch/);
    await expect(strip).toContainText("Watch");
    await expect(chart.locator("line[stroke-dasharray]")).toHaveCount(2);
    await page.getByRole("button", { name: "Copy Note for Oncology Team" }).click();
    await expect(page.getByText("Copied", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("99.7°F");
    await fits(page);
  }
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".readingStrip")).toBeHidden();
  await expect(page.getByRole("img", { name: /Temperature trend/ })).toBeVisible();
  await expect(page.getByText("Copy Note for Oncology Team")).toBeHidden();
});

test("clipboard denial offers a read-only preview", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.getByRole("button", { name: "Copy Note for Oncology Team" }).click();
  const preview = page.getByRole("textbox", { name: /Clipboard unavailable/ });
  await expect(preview).toHaveJSProperty("readOnly", true);
  await expect(preview).toHaveValue(/not a medical diagnosis/);
  await fits(page);
});

test("invalid files leave persisted logs intact and valid backups require confirmation", async ({ page }) => {
  await page.getByRole("button", { name: "Clear Data", exact: true }).click();
  await page.getByRole("button", { name: "Confirm Clear Data" }).click();
  await tab(page, "Symptom & Fever Log").click();
  await page.getByRole("spinbutton", { name: /Temperature/ }).fill("98.1");
  await page.getByRole("button", { name: "Add Entry" }).click();
  await tab(page, "Overview").click();
  const input = page.getByLabel("Choose backup");
  const upload = (buffer: Buffer) => input.setInputFiles({ name: "example.json", mimeType: "application/json", buffer });
  await upload(Buffer.from("{"));
  await expect(page.getByText(/valid JSON file/)).toBeVisible();
  await upload(Buffer.alloc(1_000_001));
  await expect(page.getByText(/exceeds the 1 MB/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("table")).toContainText("98.1°F");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export Backup" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^frostshield-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const bytes = await readFile(await file.path());
  expect(JSON.parse(bytes.toString()).seeded).toBe(false);
  await page.getByRole("button", { name: "Reset Demo", exact: true }).click();
  await page.getByRole("button", { name: "Confirm Reset Demo" }).click();
  await upload(bytes);
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
  const confirm = page.getByRole("button", { name: "Confirm Import" });
  const previous = await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage && key === "frostshield_state_v1") {
        Storage.prototype.setItem = original;
        throw new DOMException("Simulated quota failure", "QuotaExceededError");
      }
      original.call(this, key, value);
    };
    return localStorage.getItem("frostshield_state_v1");
  });
  await confirm.click();
  await expect(page.getByText(/previous record is unchanged/)).toBeVisible();
  await expect(page.getByRole("table")).toContainText("99.7°F");
  expect(await page.evaluate(() => localStorage.getItem("frostshield_state_v1"))).toBe(previous);
  await confirm.click();
  await expect(page.getByText("Backup imported.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("table")).toContainText("98.1°F");
  await expect(page.getByText("Demo Data")).toHaveCount(0);
  await fits(page);
});

async function focusRing(control: Locator) {
  await expect(control).toBeFocused();
  await expect(control).toHaveCSS("outline-style", "solid");
  await expect(control).toHaveCSS("outline-width", "3px");
}

test("keyboard navigates tabs and shows focus on buttons, inputs and checkboxes", async ({ page }) => {
  const press = (key: string) => page.keyboard.press(key);
  await press("Tab");
  await focusRing(page.getByRole("button", { name: "Reset Demo" }));
  await press("Tab");
  await press("Tab");
  await focusRing(page.getByRole("button", { name: "EN", exact: true }));
  await press("Tab");
  await focusRing(page.getByRole("button", { name: "हिन्दी" }));
  await press("Tab");
  for (const name of ["A", "A+", "°F", "°C"]) {
    await focusRing(page.getByRole("button", { name, exact: true }));
    await press("Tab");
  }
  await focusRing(tab(page, "Overview"));
  await press("End");
  await focusRing(tab(page, "Clinic Summary"));
  await press("Home");
  await press("ArrowRight");
  const log = tab(page, "Symptom & Fever Log");
  await focusRing(log);
  await expect(log).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toHaveAttribute("id", (await log.getAttribute("aria-controls"))!);
  await press("Tab");
  await press("Tab");
  await focusRing(page.getByRole("textbox", { name: "Quick Log" }));
  await press("Tab");
  await focusRing(page.getByRole("button", { name: "Parse", exact: true }));
  await press("Tab");
  const mic = page.getByRole("button", { name: "Speak entry" });
  if (await mic.isEnabled()) {
    await focusRing(mic);
    await press("Tab");
  }
  for (const chip of await page.getByRole("group", { name: "Starter readings" }).getByRole("button").all()) {
    await focusRing(chip);
    await press("Tab");
  }
  await focusRing(page.getByRole("spinbutton", { name: /Temperature/ }));
  await press("Tab");
  await press("Tab");
  await press("Tab");
  await focusRing(page.getByRole("checkbox", { name: "Chills" }));
});

test("personal profile separates demo data and provides a telephone link", async ({ page }) => {
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Oncology team phone").fill("+1 (202) 555-0144");
  await page.getByRole("button", { name: "Save profile" }).click();
  await page.getByRole("button", { name: "Start personal record" }).click();
  await expect(page.getByText("Demo Data")).toHaveCount(0);
  await expect(page.getByText(/No readings in/)).toBeVisible();
  for (const name of ["Overview", "Clinic Summary"]) {
    await tab(page, name).click();
    await expect(page.getByRole("link", { name: "Call Oncology Team" })).toHaveAttribute("href", "tel:+12025550144");
    await fits(page);
  }
});
