import { expect, test, type Page } from "@playwright/test";

const btn = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const record = (p: Page) => p.evaluate(() => localStorage.frostshield_state_v1);
async function fits(page: Page) {
  expect(await page.evaluate(() => [document.documentElement, ...document.querySelectorAll(".masthead, dialog[open], .goBag")]
    .every(el => el.scrollWidth <= el.clientWidth))).toBe(true);
}

test("display units persist and convert without changing clinical data", async ({page, context}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await btn(page,"Watch (Default)").click();
  const initial = await record(page);
  await btn(page,"°C").click();
  await page.reload();
  await expect(btn(page,"°C")).toHaveAttribute("aria-pressed","true");
  await expect(page.locator(".alert.watch").first()).toContainText("37.6°C");
  await expect(page.locator(".trendDelta")).toContainText("+0.4°C");
  await expect(page.locator(".legend")).toContainText("38.0°C");
  await expect(page.locator(".readingPoint").last()).toHaveAccessibleName(/37.6°C/);
  await btn(page,"Copy Family Update").click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("37.6°C");
  await btn(page,"Simulate Alert").click();
  await expect(page.getByRole("slider")).toHaveAttribute("aria-valuetext","37.0°C");
  await btn(page,"Simulate Alert").click();
  await page.locator(".checkStart").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("≥38.0°C",{exact:true}).click();
  await btn(page,"Continue").click();
  await btn(page,"Unsure").click();
  await dialog.locator(".goBag summary").click();
  await expect(dialog.getByRole("checkbox")).toHaveCount(6);
  await fits(page);
  await btn(page,"Copy Call Script").click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("≥38.0°C");
  await page.keyboard.press("Escape");
  await btn(page,"Show Nurse Card").click();
  await expect(dialog).toContainText("37.6°C");
  await page.keyboard.press("Escape");
  expect(await record(page)).toBe(initial);
});

test("urgent bag is independent, persistent and fits both languages and scales", async ({page}) => {
  await page.goto("/");
  await btn(page,"Urgent Spike").click();
  const initial = await record(page);
  const bag = page.locator(".goBag:visible");
  await bag.locator("summary").click();
  await bag.getByRole("checkbox").first().check();
  await page.reload();
  await page.getByRole("tab").nth(2).click();
  await bag.locator("summary").click();
  await expect(bag.getByRole("checkbox").first()).toBeChecked();
  await bag.getByRole("checkbox").last().check();
  await page.getByRole("tab").first().click();
  await bag.locator("summary").click();
  await expect(bag.locator("input:checked")).toHaveCount(2);
  for (const size of ["A", "A+"]) {
    await btn(page,size).click();
    for (const lang of ["EN","हिन्दी"]) {
      await btn(page,lang).click();
      for (const unit of ["°F","°C"]) {
        await btn(page,unit).click();
        await fits(page);
      }
    }
  }
  expect(await record(page)).toBe(initial);
});

test("blank sheet prints separately and restores the regular clinic summary", async ({page}) => {
  await page.goto("/");
  await btn(page,"Watch (Default)").click();
  await btn(page,"°C").click();
  await page.getByRole("tab").nth(3).click();
  await expect(page.getByRole("table")).toContainText("37.6°C");
  await page.evaluate(() => { window.print = () => { document.title = "Blank print requested"; }; });
  await btn(page,"Print Blank Log Sheet").click();
  await expect(page).toHaveTitle("Blank print requested");
  await page.emulateMedia({media:"print"});
  const sheet = page.locator(".blankLog");
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText("38.0°C / 100.4°F");
  await expect(sheet.locator("tbody tr")).toHaveCount(12);
  await expect(page.locator(".sheet .trend")).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(sheet).toBeHidden();
  await expect(page.locator(".sheet .trend")).toBeVisible();
});
