import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const record = (page: Page) => page.evaluate(() => localStorage.getItem("frostshield_state_v1"));

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(await page.locator("nav button, .masthead, dialog[open]").evaluateAll(nodes =>
    nodes.filter(n => n.scrollWidth > n.clientWidth || (n.matches("button") && n.scrollHeight > n.clientHeight))
      .map(n => n.textContent))).toEqual([]);
  for (const graph of await page.locator(".plot > svg").all()) {
    expect(await graph.evaluate(svg => {
      const box = svg.getBoundingClientRect();
      const labels = Array.from(svg.querySelectorAll("text"), node => node.getBoundingClientRect());
      const [start, end] = labels.slice(-2);
      return labels.every(r => r.left >= box.left - 1 && r.right <= box.right + 1 &&
        r.top >= box.top - 1 && r.bottom <= box.bottom + 1) && start.right <= end.left;
    })).toBe(true);
  }
}

test("both text sizes fit every tab in English and Hindi and persist across reload", async ({ page }) => {
  await page.goto("/");
  await button(page, "Watch (Default)").click();
  const initial = await record(page);
  for (const size of ["A+", "A"]) {
    await button(page, size).click();
    await page.reload();
    await expect(button(page, size)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveCSS("font-size", size === "A+" ? "18.4px" : "16px");
    for (const name of ["EN", "हिन्दी"]) {
      await button(page, name).click();
      for (const tab of await page.getByRole("tab").all()) {
        await tab.click();
        await fits(page);
      }
    }
  }
  expect(await record(page)).toBe(initial);
});

test("nurse card shows recent data, traps focus and returns to the trigger", async ({ page }) => {
  await page.goto("/");
  const trigger = button(page, "Show Nurse Card");
  await button(page, "Watch (Default)").click();
  await page.evaluate(() => {
    const key = "frostshield_state_v1";
    const state = JSON.parse(localStorage.getItem(key)!);
    state.profile.oncologyTeamPhone = "+1 202 555 0123";
    state.questions = ["Question one", "Question two", "Question three", "Question four"];
    localStorage.setItem(key, JSON.stringify(state));
  });
  await page.reload();
  await button(page, "A+").click();
  const initial = await record(page);
  await trigger.click();
  const card = page.getByRole("dialog");
  await expect(card).toBeVisible();
  for (const text of ["Watch", "Cycle Day", "8", "99.7°F", "Fatigue", "Cold sensitivity", "Informational only"]) {
    await expect(card).toContainText(text);
  }
  await expect(card.locator("time")).toHaveAttribute("datetime", /T/);
  await expect(card.getByRole("listitem")).toHaveCount(3);
  await expect(card).not.toContainText("Question four");
  const phone = card.getByRole("link");
  await expect(phone).toHaveAttribute("href", "tel:+12025550123");
  await fits(page);
  const close = card.getByRole("button", { name: "Close", exact: true });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(phone).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.getByRole("tab", { name: "Clinic Summary" }).click();
  await button(page, "हिन्दी").click();
  await button(page, "नर्स कार्ड दिखाएँ").click();
  await expect(card).toContainText("थकान");
  await expect(card).toContainText("निगरानी");
  await fits(page);
  await button(page, "बंद करें").click();
  await expect(card).toBeHidden();
  expect(await record(page)).toBe(initial);
});

test("starter chips parse editable drafts without saving", async ({ page }) => {
  await page.goto("/");
  await button(page, "Watch (Default)").click();
  await page.getByRole("tab", { name: "Symptom & Fever Log" }).click();
  const initial = await record(page);
  for (const [temp, tag] of [["100.8", "chills"], ["99.6", "cough"], ["101.5", "shortness of breath"]]) {
    await button(page, temp + "°F + " + tag).click();
    await expect(page.getByLabel("Quick Log", { exact: true })).toHaveValue(temp + "°F " + tag);
    await expect(page.locator('[name="temperature"]')).toHaveValue(temp);
    await expect(page.locator('[name="symptoms"]:checked')).toHaveCount(1);
    await expect(page.locator('[value="' + tag.replaceAll(" ", "_") + '"]')).toBeChecked();
    await expect(page.locator(".quickLog p")).toContainText("review & save");
    expect(await record(page)).toBe(initial);
  }
  await button(page, "हिन्दी").click();
  await button(page, "100.8°F + ठंड लगना").click();
  await expect(page.getByLabel("ठंड लगना", { exact: true })).toBeChecked();
  await fits(page);
  expect(await record(page)).toBe(initial);
});
