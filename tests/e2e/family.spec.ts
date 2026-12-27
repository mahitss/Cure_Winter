import { expect, test } from "@playwright/test";

test("family copy and unsaved action notes fit both languages and scales", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const record = () => page.evaluate(() => localStorage.getItem("frostshield_state_v1"));
  const fits = async () => expect(await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  await button("Watch (Default)").click();
  const saved = await record();
  expect(saved).toBeTruthy();
  const tabs = page.getByRole("tab");
  for (const language of ["EN", "हिन्दी"]) {
    const en = language === "EN";
    await button(language).click();
    for (const scale of ["A", "A+"]) {
      await button(scale).click();
      for (const index of [0, 3]) {
        await tabs.nth(index).click();
        await button(en ? "Copy Family Update" : "परिवार के लिए अपडेट कॉपी करें").click();
        await expect(page.locator(".handoff [role=status]")).toHaveText(en ? "Copied" : "कॉपी हो गया");
        const text = await page.evaluate(() => navigator.clipboard.readText());
        expect(text).toContain(en ? "99.7°F · 1h ago" : "99.7°F · 1 घंटा पहले");
        expect(text).toContain(en ? "Fatigue" : "थकान");
        expect(text).not.toContain("Resting after");
        await fits();
      }
      await tabs.nth(1).click();
      const notes = page.locator(".entryCard textarea");
      await notes.fill("Original");
      const action = en ? "Rested" : "आराम किया";
      await button(action).click();
      await expect(notes).toHaveValue("Original\n" + action);
      await expect(button(action)).toBeDisabled();
      expect(await record()).toBe(saved);
      await fits();
    }
  }
});

test("family clipboard fallback offers a selectable read-only update", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { value: undefined }); });
  await page.getByRole("button", { name: "Copy Family Update" }).click();
  const preview = page.getByRole("textbox", { name: /Clipboard unavailable/ });
  await expect(preview).toHaveJSProperty("readOnly", true);
  await expect(preview).toHaveValue(/1h ago[\s\S]*not a medical diagnosis/);
});
