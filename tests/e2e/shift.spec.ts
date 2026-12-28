import { expect, test, type Page } from "@playwright/test";

const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
async function fits(page: Page) {
  expect(await page.evaluate(() => [document.documentElement, ...document.querySelectorAll(".shiftStrip, dialog[open]")]
    .every(element => element.scrollWidth <= element.clientWidth))).toBe(true);
}

test("shift, threshold reference and shared snapshot fit at both scales", async ({page}) => {
  await page.goto("/");
  await button(page,"Watch (Default)").click();
  for (const size of ["A", "A+"]) {
    await button(page,size).click();
    for (const lang of ["हिन्दी", "EN"]) {
      await button(page,lang).click();
      await expect(page.locator(".shiftStrip circle")).toHaveCount(3);
      await expect(page.locator(".shiftStrip rect")).toHaveCount(1);
      await fits(page);
      const trigger = button(page,lang === "EN" ? "Why these thresholds?" : "ये सीमाएँ क्यों?");
      await trigger.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toContainText("≥100.4°F");
      await expect(dialog).toContainText("37.5–37.9°C");
      await fits(page);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    }
  }
  await button(page,"Preview Handoff").click();
  await expect(page.getByRole("dialog").locator(".shiftStrip circle")).toHaveCount(3);
  await fits(page);
});

test("wizard and nurse scripts copy and offer selectable text when denied", async ({page, context}) => {
  await context.grantPermissions(["clipboard-read","clipboard-write"]);
  await page.goto("/");
  await button(page,"Watch (Default)").click();
  const saved = await page.evaluate(() => localStorage.frostshield_state_v1);
  await page.locator(".checkStart").click();
  const card = page.getByRole("dialog");
  await card.getByText("≥100.4°F",{exact:true}).click();
  await card.locator("[aria-pressed]").first().click();
  await button(page,"Continue").click();
  await button(page,"Unsure").click();
  await button(page,"Copy Call Script").click();
  await expect(card.locator(".callScript [role=status]")).toHaveText("Copied");
  const read = () => page.evaluate(() => navigator.clipboard.readText());
  expect(await read()).toContain("Quick check selections (unsaved): ≥100.4°F, Chills");
  await fits(page);
  await page.keyboard.press("Escape");
  await button(page,"Show Nurse Card").click();
  await button(page,"Copy Call Script").click();
  await expect(card.locator(".callScript [role=status]")).toHaveText("Copied");
  expect(await read()).toContain("+0.8°F");
  expect(await read()).not.toContain("unsaved");
  await page.evaluate(() => Object.defineProperty(navigator.clipboard,"writeText", {
    value: async () => { throw new Error("denied"); }
  }));
  await button(page,"Copy Call Script").click();
  await expect(card.locator("textarea[readonly]")).toHaveValue(/Informational only/);
  await fits(page);
  expect(await page.evaluate(() => localStorage.frostshield_state_v1)).toBe(saved);
});
