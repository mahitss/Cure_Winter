import { expect, test, type Page } from "@playwright/test";
import { STORAGE_KEY } from "../../src/lib/storage";

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(page.viewportSize()!.width);
}

async function checklist(page: Page) {
  await page.goto("/");
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Winter Safety Checklist" }).click();
  return page.getByRole("checkbox", { name: "Check the air filter" });
}

test("a second tab updates the open checklist without a reload or write echo", async ({ page, context }) => {
  const first = await checklist(page);
  const second = await context.newPage();
  const other = await checklist(second);
  await expect(first).not.toBeChecked();
  await second.evaluate(key => {
    window.addEventListener("storage", event => {
      if (event.key === key) document.title = "Unexpected write echo";
    });
  }, STORAGE_KEY);
  await other.check();
  await expect(first).toBeChecked();
  await expect(page.getByText("Synced update from another tab")).toBeVisible();
  await expect(page.getByText("3 of 5 completed")).toBeVisible();
  await fits(page);
  await expect(second).not.toHaveTitle("Unexpected write echo");
  await first.uncheck();
  await expect(other).not.toBeChecked();
  await fits(second);
});

test("malformed or unrelated updates never replace the open record", async ({ page, context }) => {
  const first = await checklist(page);
  await first.check();
  const second = await context.newPage();
  await second.goto("/");
  await second.evaluate(key => {
    const data = JSON.parse(localStorage.getItem(key)!);
    data.checklist = [];
    localStorage.setItem("unrelated", JSON.stringify(data));
    localStorage.setItem(key, "{");
    localStorage.setItem(key, JSON.stringify({ ...data, schemaVersion: 3 }));
    localStorage.setItem("test-sync-end", "done");
  }, STORAGE_KEY);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("test-sync-end"))).toBe("done");
  await expect(first).toBeChecked();
  await expect(page.getByText("3 of 5 completed")).toBeVisible();
  await expect(page.getByText("Synced update from another tab")).toHaveCount(0);
});

test("an unsaved local change is retained until the caregiver resolves a conflict", async ({ page, context }) => {
  const first = await checklist(page);
  const second = await context.newPage();
  await checklist(second);
  await page.evaluate(key => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (this === localStorage && name === key) {
        Storage.prototype.setItem = original;
        throw new DOMException("Simulated failure", "QuotaExceededError");
      }
      original.call(this, name, value);
    };
  }, STORAGE_KEY);
  await first.check();
  await expect(page.getByText(/Save failed/)).toBeVisible();
  await second.getByRole("checkbox", { name: "Confirm visitor plans" }).check();
  await expect(page.getByText(/Another tab saved changes/)).toBeVisible();
  await expect(first).toBeChecked();
  await fits(page);
  await page.getByRole("button", { name: "Use saved record" }).click();
  await expect(first).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Confirm visitor plans" })).toBeChecked();
});

test("share metadata uses a public square image and summary card", async ({ page }) => {
  await page.goto("/");
  const url = "https://frostshield-delta.vercel.app/";
  for (const [attribute, prefix] of [["property", "og"], ["name", "twitter"]]) {
    const meta = (key: string) => page.locator(`meta[${attribute}="${prefix}:${key}"]`);
    await expect(meta("title")).toHaveAttribute("content", /FrostShield/);
    await expect(meta("description")).toHaveAttribute("content", /informational only/);
    await expect(meta("image")).toHaveAttribute("content", url + "icon-512.png");
  }
  const canonical = await page.locator('meta[property="og:url"]').getAttribute("content");
  expect(new URL(canonical!).href).toBe(url);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary");
  const icon = await page.request.get("/icon-512.png");
  expect(icon.status()).toBe(200);
  expect(icon.headers()["content-type"]).toContain("image/png");
  await fits(page);
});

test("waiting worker activates on request and keeps offline navigation", async ({ page, context }) => {
  await page.goto("/");
  await expect(page.getByText("Available offline on this device")).toBeVisible();
  await page.evaluate(async () => {
    await caches.open("frostshield-shell-v1");
    await caches.open("unrelated-cache");
    // A different script URL triggers a real install in this isolated browser context.
    await navigator.serviceWorker.register("/sw.js?update-test", { scope: "/" });
  });
  const refresh = page.getByRole("button", { name: "Update ready — Refresh" });
  await expect(refresh).toBeVisible();
  await fits(page);
  expect(await page.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.state))
    .toBe("installed");
  await Promise.all([page.waitForEvent("load"), refresh.click()]);
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
  const keys = await page.evaluate(() => caches.keys());
  expect(keys).not.toContain("frostshield-shell-v1");
  expect(keys).toContain("frostshield-shell-v2");
  expect(keys).toContain("unrelated-cache");
  await context.setOffline(true);
  const response = await page.reload();
  expect(response?.fromServiceWorker()).toBe(true);
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
});
