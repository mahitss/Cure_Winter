import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const storage = (page: Page) => page.evaluate(() => JSON.stringify(localStorage));

async function fits(page: Page) {
  expect(await page.evaluate(() => [document.documentElement, ...document.querySelectorAll("dialog[open], .wallet")]
    .every(el => el.scrollWidth <= el.clientWidth))).toBe(true);
}

test("guided check preserves records and shows chart bands and change", async ({ page }) => {
  await page.goto("/");
  await button(page, "Watch (Default)").click();
  await expect(page.locator(".trend rect[data-zone]")).toHaveCount(3);
  await expect(page.locator(".trendDelta")).toContainText("vs previous");
  for (const size of ["A", "A+"]) {
    await button(page, size).click();
    for (const lang of ["EN", "हिन्दी"]) {
      const hi = lang !== "EN";
      await button(page, lang).click();
      const initial = await storage(page);
      await fits(page);
      await page.locator(".checkStart").click();
      const dialog = page.getByRole("dialog");
      await dialog.getByText("≥100.4°F", { exact: true }).click();
      await expect(dialog.locator(".alert.urgent")).toBeVisible();
      await fits(page);
      await dialog.locator("[aria-pressed]").first().click();
      await button(page, hi ? "आगे" : "Continue").click();
      await button(page, hi ? "पता नहीं" : "Unsure").click();
      await expect(dialog.locator("li").first()).toContainText("99.7°F");
      await expect(dialog.locator(".alert.urgent")).toBeVisible();
      await fits(page);
      await page.keyboard.press("Escape");
      expect(await storage(page)).toBe(initial);
    }
  }
});

test("wallet PNG from nurse and summary, QR by opt-in", async ({ page }) => {
  await page.goto("/");
  await button(page, "Watch (Default)").click();
  await button(page, "A+").click();
  await button(page, "Show Nurse Card").click();
  for (const qr of [false, true]) {
    if (qr) {
      await page.keyboard.press("Escape");
      await page.getByRole("tab", { name: "Clinic Summary" }).click();
      await button(page, "हिन्दी").click();
    }
    const wallet = page.locator(".wallet:visible");
    await wallet.locator("summary").click();
    const toggle = wallet.getByRole("checkbox", { name: /QR/ });
    await expect(toggle).not.toBeChecked();
    if (qr) await toggle.check();
    await fits(page);
    const pending = page.waitForEvent("download");
    await wallet.getByRole("button", { name: /PNG/ }).click();
    const png = await readFile(await (await pending).path());
    expect(png.toString("ascii", 1, 4)).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 680]);
  }
});
