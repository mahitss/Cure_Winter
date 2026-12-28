import { expect, it } from "vitest";
import { createSeededState } from "./storage";
import { dictionary } from "./i18n";
import { callScript } from "./callScript";
import { shiftPeriod, shiftTimeline } from "./shift";

const now = new Date(2026, 11, 28, 14, 0).getTime();
const hour = 3600000;
function entry(age: number, temperature = 98.6) {
  return { id: String(age), unit: "F" as const, temperature, symptoms: [],
    timestamp: new Date(now - age * hour).toISOString() };
}

it.each(["en", "hi"] as const)("reports only allowed facts in %s", lang => {
  const state = createSeededState();
  const t = dictionary[lang];
  state.profile.patientFirstName = "Private";
  state.profile.oncologyTeamPhone = "+12025550123";
  state.questions = ["Private question"];
  state.logs = [
    { ...entry(1, 99.7), symptoms: ["chills"], notes: "Private note\nRested\nगर्म पेय लिया" },
    { ...entry(2, 37), unit: "C" },
    { ...entry(25), symptoms: ["bleeding"], notes: "Contacted care team" },
    { ...entry(-1), notes: "Re-checked temp" },
  ];
  const before = JSON.stringify(state);
  const script = callScript(state, now, lang);
  for (const value of [t.watch, t.chills, t.rested, t.warmFluids, t.disclaimer, "99.7°F", "+1.1°F", "+12025550123"]) {
    expect(script).toContain(value);
  }
  for (const value of ["Private", t.bleeding, t.contacted, t.rechecked, t.urgentAction]) expect(script).not.toContain(value);
  const wizard = callScript(state, now, lang, { band: "urgent", selected: ["cough"], days: "4" });
  expect(wizard).toContain(t.urgent);
  expect(wizard).toContain(t.cough);
  expect(wizard).toContain("≥100.4°F");
  expect(JSON.stringify(state)).toBe(before);
});

it("leaves missing details unknown without inventing treatment or a reading", () => {
  const state = createSeededState();
  state.logs = [];
  delete state.profile.cycleDay;
  delete state.profile.oncologyTeamPhone;
  const script = callScript(state, now, "en");
  expect(script).toContain(dictionary.en.notRecorded);
  expect(script).not.toMatch(/undefined|°|cycle day|phone|dose|take medicine/i);
});

it("bins local dayparts, sorts and applies the existing symptom rules", () => {
  expect([6,12,18,0].map(h => shiftPeriod(new Date(2026,11,28,h).getTime()))).toEqual([0,1,2,3]);
  const { points, gaps } = shiftTimeline([entry(24), entry(0), entry(25), entry(-1),
    { ...entry(12), temperature: undefined }, { ...entry(8), symptoms: ["confusion"] }, entry(16,99.5)], now);
  expect(points.map(p => p.level)).toEqual(["normal","watch","urgent","normal"]);
  expect(gaps).toHaveLength(0);
});

it("marks only gaps over eight hours, including the window edges", () => {
  expect(shiftTimeline([], now).points).toEqual([]);
  expect(shiftTimeline([entry(1)], now).gaps[0].x).toBe(0);
  expect(shiftTimeline([entry(23),entry(9)], now).gaps).toHaveLength(2);
});
