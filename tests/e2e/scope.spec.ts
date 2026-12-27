import { expect, test } from "@playwright/test";

test("elapsed badge and printed ranges in both languages and text sizes", async ({ page }) => {
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Watch (Default)").click();
  await page.evaluate(() => {
    const key = "frostshield_state_v1";
    const state = JSON.parse(localStorage.getItem(key)!);
    for (const days of [2, 4, 9]) {
      state.logs.push({ ...state.logs[0], id: "past-" + days, temperature: 101,
        timestamp: new Date(Date.now() - days * 86400000).toISOString() });
    }
    localStorage.setItem(key, JSON.stringify(state));
  });
  await page.reload();
  const fits = async () => expect(await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  const tabs = page.getByRole("tab");
  const controls = page.locator(".summaryRange [role=group]");
  const sheet = page.getByRole("article");
  for (const language of ["EN", "हिन्दी"]) {
    const en = language === "EN";
    await button(language).click();
    for (const size of ["A", "A+"]) {
      await button(size).click();
      await expect(page.locator(".elapsed")).toHaveText(en ? "1h ago" : "1 घंटा पहले");
      await fits();
      await tabs.nth(3).click();
      const labels = en ? ["72 Hours", "7 Days", "All"] : ["72 घंटे", "7 दिन", "सभी"];
      const titles = en ? ["Last 72 Hours", "Last 7 Days", "All history"] : ["पिछले 72 घंटे", "पिछले 7 दिन", "पूरा रिकॉर्ड"];
      await expect(button(labels[0])).toHaveAttribute("aria-pressed", "true");
      for (const i of [1, 2, 0]) {
        await button(labels[i]).click();
        await expect(sheet.locator("tbody tr")).toHaveCount(4 + i);
        await expect(sheet.locator(".readingPoint")).toHaveCount(4 + i);
        await expect(sheet.locator(".trend .panelHead")).toContainText(titles[i]);
        await expect(sheet.locator(".alertTitle")).toContainText(en ? "Watch" : "निगरानी");
        await fits();
        await page.emulateMedia({ media: "print" });
        await expect(controls).toBeHidden();
        await expect(sheet.locator(".summaryRange strong")).toHaveText(
          (en ? "Summary Range: " : "सारांश की अवधि: ") + titles[i]);
        await expect(sheet.locator(".summaryRange strong")).toBeVisible();
        await page.emulateMedia({ media: "screen" });
      }
      await tabs.first().click();
    }
  }
});
