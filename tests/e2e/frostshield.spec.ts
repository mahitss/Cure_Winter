import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const tab = (page: Page, name: string) => page.getByRole("tab", { name, exact: true });
const empty = "No entries yet. Log a temperature or symptom to begin.";

async function fits(page: Page) {
  const { width, scroll } = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(width).toBe(page.viewportSize()?.width);
  expect(scroll).toBeLessThanOrEqual(width);
}

async function clearDemo(page: Page) {
  await button(page, "Clear Data").click();
  await page.getByRole("alert").getByRole("button", { name: "Confirm Clear Data" }).click();
  await expect(page.getByText("Normal", { exact: true })).toBeVisible();
  await expect(page.getByText("Demo Data")).toHaveCount(0);
  await expect(page.getByText(
    "No configured alerts in the last 24h — keep monitoring symptoms and follow your oncology team's instructions.",
    { exact: true },
  )).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Demo Data", { exact: true })).toBeVisible();
});

test("seeded overview identifies sample data and shows the disclaimer", async ({ page }) => {
  await expect(page.getByText("Watch", { exact: true })).toBeVisible();
  await expect(page.getByRole("complementary")).toContainText(
    "Informational only — not a medical diagnosis; contact your oncology team for clinical advice",
  );
  await fits(page);
});

test("clear and reset use inline confirmation", async ({ page }) => {
  await button(page, "Clear Data").click();
  await button(page, "Cancel").click();
  await expect(page.getByText("Demo Data")).toBeVisible();
  await clearDemo(page);
  await tab(page, "Symptom & Fever Log").click();
  await expect(page.getByText(empty)).toBeVisible();
  await button(page, "Reset Demo").click();
  await button(page, "Confirm Reset Demo").click();
  await expect(page.getByText("Demo Data")).toBeVisible();
  await expect(page.getByText("Watch", { exact: true })).toBeVisible();
});

test("urgent alert persists across reload and clears after deletion", async ({ page }) => {
  await clearDemo(page);
  await button(page, "Log Temperature/Symptom").click();
  await expect(page.getByText(empty)).toBeVisible();
  await page.getByRole("spinbutton", { name: "Temperature (°F)" }).fill("100.4");
  await page.getByRole("checkbox", { name: "Shortness of breath" }).check();
  await button(page, "Add Entry").click();

  async function urgent() {
    await expect(page.getByText("Urgent", { exact: true })).toBeVisible();
    await expect(page.getByText(/Temperature 100\.4°F reached/)).toBeVisible();
    await expect(page.getByText("Reported symptom: shortness of breath.")).toBeVisible();
    await fits(page);
  }
  await urgent();
  await page.reload();
  await urgent();
  await tab(page, "Symptom & Fever Log").click();
  await page.getByRole("button", { name: /^Delete entry/ }).click();
  await button(page, "Delete").click();
  await expect(page.getByText(empty)).toBeVisible();
  await page.reload();
  await expect(page.getByText("Normal", { exact: true })).toBeVisible();
  await tab(page, "Symptom & Fever Log").click();
  await expect(page.getByText(empty)).toBeVisible();
});

test("custom checklist item persists, toggles and can be removed", async ({ page }) => {
  const task = "Pack spare mittens";
  const checklist = tab(page, "Winter Safety Checklist");
  await checklist.click();
  await page.getByLabel("Category").selectOption("cold_protection");
  await page.getByRole("textbox", { name: "Item" }).fill(task);
  await button(page, "Add Item").click();
  const box = page.getByRole("checkbox", { name: task });
  await box.check();
  await expect(page.getByText("3 of 6 completed")).toBeVisible();
  await fits(page);
  await page.reload();
  await expect(page.getByText("Demo Data")).toBeVisible();
  await checklist.click();
  await expect(box).toBeChecked();
  await button(page, "Delete " + task).click();
  await expect(box).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("Demo Data")).toBeVisible();
  await checklist.click();
  await expect(page.getByText("2 of 5 completed")).toBeVisible();
  await expect(box).toHaveCount(0);
});

test("clinic summary fits the viewport and hides controls in print", async ({ page }) => {
  await tab(page, "Clinic Summary").click();
  const sheet = page.getByRole("article");
  await expect(sheet.getByText("Care Profile")).toBeVisible();
  await expect(sheet.getByText("Cycle day: 8")).toBeVisible();
  await expect(sheet.getByText("Alerts · Last 24 hours")).toBeVisible();
  await expect(sheet.getByText("Watch", { exact: true })).toBeVisible();
  await expect(sheet.getByRole("table")).toContainText("99.7°F");
  const print = button(page, "Print / Save as PDF");
  await expect(print).toBeVisible();
  await fits(page);
  await page.evaluate(() => {
    window.print = () => { document.title = "Print invoked"; };
  });
  await print.click();
  await expect(page).toHaveTitle("Print invoked");
  await page.emulateMedia({ media: "print" });
  await expect(print).toBeHidden();
  await expect(page.getByRole("navigation")).toBeHidden();
  await expect(sheet.getByText("Questions for Your Oncologist")).toBeVisible();
});

test("failed local write warns and retry persists the change", async ({ page }) => {
  await tab(page, "Winter Safety Checklist").click();
  const box = page.getByRole("checkbox", { name: "Check the air filter" });
  await expect(box).not.toBeChecked();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === window.localStorage && key === "frostshield_state_v1") {
        Storage.prototype.setItem = original;
        throw new DOMException("Simulated quota failure", "QuotaExceededError");
      }
      original.call(this, key, value);
    };
  });
  await box.check();
  const warning = page.getByRole("alert").filter({ hasText: "Save failed" });
  await expect(warning).toContainText("Save failed");
  await expect(box).toBeChecked();
  await fits(page);
  await warning.getByRole("button", { name: "Retry save" }).click();
  await expect(warning).toBeHidden();
  await page.reload();
  await expect(page.getByText("Demo Data")).toBeVisible();
  await tab(page, "Winter Safety Checklist").click();
  await expect(box).toBeChecked();
});
