import { test, expect, type Page } from "@playwright/test";
import { createSeededState, STORAGE_KEY } from "../../src/lib/storage";

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test("encrypted handoff and malformed links do not initialize or change viewer storage", async ({ page, browser }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Clinic Summary" }).click();
  await page.getByPlaceholder("What would you like to ask?").fill("What should I bring?");
  await page.getByRole("button", { name: "Add Question" }).click();
  await page.getByRole("button", { name: "Create encrypted link" }).click();
  const field = page.getByLabel("Encrypted caregiver link");
  await expect(field).toBeVisible();
  const url = await field.inputValue();
  await fits(page);
  const viewport = page.viewportSize()!;
  const viewer = await browser.newPage({ viewport, isMobile: viewport.width === 390, hasTouch: viewport.width === 390 });
  const record = JSON.stringify({ ...createSeededState(), checklistDate: "2020-01-01" });
  await viewer.addInitScript(({ key, record }) => localStorage.setItem(key, record), { key: STORAGE_KEY, record });
  const stored = () => viewer.evaluate(key => localStorage.getItem(key), STORAGE_KEY);
  await viewer.goto(url);
  await expect(viewer.getByText("Read-only caregiver handoff")).toBeVisible();
  await expect(viewer.getByText("What should I bring?")).toBeVisible();
  await expect(viewer.getByRole("img", { name: /Temperature trend/ })).toBeVisible();
  await expect(viewer.getByRole("table")).toContainText("Fatigue");
  await expect(viewer.getByRole("tablist")).toHaveCount(0);
  expect(await stored()).toBe(record);
  await fits(viewer);
  await viewer.evaluate(() => { location.hash = "snapshot=broken"; });
  await expect(viewer.getByRole("article").getByRole("alert")).toContainText("Cannot open");
  expect(await stored()).toBe(record);
  await viewer.close();
});

test("speech creates a reviewable draft without saving", async ({ page }) => {
  await page.addInitScript(() => {
    class Speech {
      onresult!: (event: { results: { transcript: string }[][] }) => void;
      onend!: () => void;
      start() {
        setTimeout(() => {
          this.onresult({ results: [[{ transcript: "101.8 fever, chills 20m ago" }]] });
          this.onend();
        }, 200);
      }
      abort() {}
    }
    Object.defineProperty(window, "SpeechRecognition", { value: Speech });
  });
  await page.goto("/");
  await page.getByRole("tab", { name: "Symptom & Fever Log" }).click();
  await page.getByRole("button", { name: "Speak entry" }).click();
  await expect(page.getByText(/Parsed: 101.8/)).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Chills" })).toBeChecked();
  await expect(page.getByText("Showing 3 of 3 entries")).toBeVisible();
  await fits(page);
});

test("typing stays available without speech support", async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ["SpeechRecognition", "webkitSpeechRecognition"])
      Object.defineProperty(window, name, { value: undefined });
  });
  await page.goto("/");
  await page.getByRole("tab", { name: "Symptom & Fever Log" }).click();
  await expect(page.getByRole("button", { name: "Speak entry" })).toBeDisabled();
  await expect(page.getByLabel("Quick Log")).toBeEditable();
  await fits(page);
});

test("weather is opt-in, caches only conditions and handles unavailable service", async ({ page }) => {
  let calls = 0;
  await page.route("https://api.open-meteo.com/**", route => {
    calls++;
    if (calls > 1) return route.abort();
    return route.fulfill({ json: { current: { temperature_2m: 10, relative_humidity_2m: 35 } } });
  });
  await page.goto("/");
  await page.getByText("Enter city coordinates").click();
  expect(calls).toBe(0);
  await page.getByLabel("Latitude").fill("51.5");
  await page.getByLabel("Longitude").fill("-0.12");
  await page.getByRole("button", { name: "Check weather" }).click();
  await expect(page.getByText(/Pack gloves/)).toBeVisible();
  await expect(page.getByText(/Check indoor humidity/)).toBeVisible();
  await fits(page);
  await page.reload();
  await expect(page.getByText(/Pack gloves/)).toBeVisible();
  expect(calls).toBe(1);
  await page.getByText("Enter city coordinates").click();
  await page.getByLabel("Latitude").fill("51.5");
  await page.getByLabel("Longitude").fill("-0.12");
  await page.getByRole("button", { name: "Check weather" }).click();
  await expect(page.getByText(/Offline or weather unavailable/)).toBeVisible();
});
