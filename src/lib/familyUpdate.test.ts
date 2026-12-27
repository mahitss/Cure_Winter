import { expect, test } from "vitest";
import { appendAction, familyUpdate } from "./familyUpdate";
import { createSeededState } from "./storage";
import { localDate } from "./visit";

const now = new Date(2026, 11, 27, 12).getTime();
const hour = 3_600_000;

function fixture() {
  const state = createSeededState();
  state.seeded = false;
  state.profile.patientFirstName = "Private";
  state.profile.oncologyTeamPhone = "+12025550123";
  state.questions = ["Confidential question"];
  state.logs = [26, 1, 3].map((age, index) => ({
    ...state.logs[index], timestamp: new Date(now - age * hour).toISOString(),
    notes: "Secret note", temperature: age === 1 ? 99.7 : 98,
    symptoms: age === 26 ? ["bleeding"] : ["chills"],
  }));
  return state;
}

test("family update limits symptoms to 24 hours and excludes identifying fields", () => {
  const state = fixture();
  state.profile.nextVisitDate = localDate(new Date(now + 2 * 86400000));
  const text = familyUpdate(state, now, "en");
  expect(text).toContain("Watch");
  expect(text).toContain("99.7°F · 1h ago");
  expect(text.match(/Chills/g)).toHaveLength(1);
  expect(text).toContain("Cycle Day: 8");
  expect(text).toContain("In 2 days");
  expect(text).toContain("not a medical diagnosis");
  expect(text).not.toMatch(/Private|12025550123|Secret|Confidential|Bleeding/);
});

test("Hindi uses the preferred temperature unit, urgent status and local visit day", () => {
  const state = fixture();
  state.logs[1].symptoms = ["shortness_of_breath"];
  state.profile.nextVisitDate = localDate(new Date(now));
  state.profile.tempUnitPreference = "C";
  const text = familyUpdate(state, now, "hi");
  for (const field of ["तत्काल", "37.6°C · 1 घंटा पहले", "साँस फूलना", "आज", "यह चिकित्सीय निदान नहीं है"]) {
    expect(text).toContain(field);
  }
  expect(text).not.toMatch(/Private|12025550123|Secret|Confidential|रक्तस्राव/);
});

test("old temperature still has an age with no recent symptoms or visit", () => {
  const state = fixture();
  state.logs = state.logs.slice(0, 1);
  const en = familyUpdate(state, now, "en");
  const hi = familyUpdate(state, now, "hi");
  expect(en).toContain("Normal");
  expect(en).toContain("1d ago");
  expect(hi).toContain("1 दिन पहले");
  expect(en).not.toMatch(/Symptoms|Next Clinic Visit/);
  expect(hi).not.toMatch(/लक्षण|अगली क्लिनिक मुलाकात/);
});

test("empty demo record is labelled and never invents a reading", () => {
  const state = createSeededState();
  state.logs = [];
  expect(familyUpdate(state, now, "en")).toContain("Demo Data");
  expect(familyUpdate(state, now, "hi")).toContain("कोई माप नहीं");
});

test("actions preserve existing text and skip duplicates in either language", () => {
  const notes = appendAction("My note", "rested", "en");
  expect(notes).toBe("My note\nRested");
  expect(appendAction(notes, "rested", "hi")).toBe(notes);
  expect(appendAction("RESTED.", "rested", "en")).toBe("RESTED.");
  expect(appendAction("", "warmFluids", "hi")).toBe("गर्म पेय लिया");
});

test("actions fit the notes limit without truncation", () => {
  expect(appendAction("a".repeat(493), "rested", "en")).toHaveLength(500);
  const long = "a".repeat(494);
  expect(appendAction(long, "rested", "en")).toBe(long);
});
