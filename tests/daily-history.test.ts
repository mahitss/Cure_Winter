import { expect, it } from "vitest";
import { filterLogs, type LogFilters } from "../src/lib/logFilters";
import { FrostShieldStateSchema, type LogEntry } from "../src/lib/schemas";
import { createSeededState, importBackup, rollChecklist } from "../src/lib/storage";

const today = new Date(2027, 0, 1, 0, 5);
const dated = (checklistDate: string) => ({ ...createSeededState(), checklistDate });

it("leaves a checklist from the same local day untouched", () => {
  const state = dated("2027-01-01");
  expect(rollChecklist(state, today)).toBe(state);
});

it("resets yesterday once, preserves custom items and leaves other data intact", () => {
  const state = dated("2026-12-31");
  state.checklist.push({ ...state.checklist[0], id: "custom-1", label: "Pack warm socks", checked: true });
  const result = rollChecklist(state, today);
  expect(result.previousChecklistSummary).toEqual({ date: "2026-12-31", completed: 3, total: 6 });
  expect(result.checklistDate).toBe("2027-01-01");
  expect(result.checklist.every(item => !item.checked)).toBe(true);
  expect(result.checklist.at(-1)).toMatchObject({ id: "custom-1", label: "Pack warm socks" });
  expect(state.checklist.at(-1)?.checked).toBe(true);
  expect(result.logs).toBe(state.logs);
  expect(result.profile).toBe(state.profile);
  expect(rollChecklist(result, today)).toBe(result);
});

it("uses the actual previous date after a gap and never rolls dates backwards", () => {
  const old = rollChecklist(dated("2026-12-20"), today);
  expect(old.previousChecklistSummary?.date).toBe("2026-12-20");
  const future = dated("2027-01-02");
  expect(rollChecklist(future, today)).toBe(future);
});

it.each(["M001.6", "M001.7"])("imports %s v1 snapshots and initializes the day without losing progress", async version => {
  const legacy = createSeededState();
  delete legacy.checklistDate;
  legacy.seeded = false;
  if (version === "M001.7") {
    legacy.questions = ["What should I bring?"];
    legacy.profile.nextVisitDate = "2027-01-08";
  }
  const parsed = await importBackup(new Blob([JSON.stringify(legacy)]));
  expect(parsed).toEqual(legacy);
  const next = rollChecklist(parsed, today);
  expect(next.checklistDate).toBe("2027-01-01");
  expect(next.previousChecklistSummary).toBeUndefined();
  expect(next.checklist).toEqual(legacy.checklist);
  expect(next.questions).toEqual(legacy.questions);
});

it("rejects impossible counts and invalid calendar dates", () => {
  const state = dated("2026-12-30");
  const previous = { date: "2026-12-29", completed: 1, total: 5 };
  for (const patch of [{ date: "2026-02-30" }, { completed: 6 }, { total: -1 }, { completed: 1.5 }]) {
    expect(FrostShieldStateSchema.safeParse({
      ...state, previousChecklistSummary: { ...previous, ...patch },
    }).success).toBe(false);
  }
  expect(FrostShieldStateSchema.safeParse(dated("2026-13-40")).success).toBe(false);
});

const base = { timestamp: "2025-01-01T12:00:00Z", unit: "F" } as const;
const logs: LogEntry[] = [
  { ...base, id: "one", temperature: 99.4, symptoms: ["pain"], notes: "After lunch" },
  { ...base, id: "two", temperature: 99.5, symptoms: ["fatigue"], notes: "After rest" },
  { ...base, id: "three", temperature: 38, unit: "C", symptoms: [] },
  { ...base, id: "four", symptoms: ["shortness_of_breath"] },
  { ...base, id: "five", symptoms: ["cough", "pain"] },
];
function ids(filters: Partial<LogFilters>) {
  return filterLogs(logs, { query: "", alertsOnly: false, symptoms: [], ...filters }).map(entry => entry.id);
}

it("classifies historic readings and symptom-only alerts at the time recorded", () => {
  expect(ids({ alertsOnly: true })).toEqual(["two", "three", "four", "five"]);
  expect(ids({})).toHaveLength(5);
});

it("matches notes and readable symptom labels regardless of case or outer whitespace", () => {
  expect(ids({ query: "  AFTER " })).toEqual(["one", "two"]);
  expect(ids({ query: "of Breath" })).toEqual(["four"]);
});

it("matches any selected chip and intersects with level and text filters", () => {
  expect(ids({ symptoms: ["pain", "fatigue"] })).toEqual(["one", "two", "five"]);
  expect(ids({ alertsOnly: true, symptoms: ["pain", "fatigue"], query: "after" })).toEqual(["two"]);
  expect(ids({ symptoms: ["pain"], query: "rest" })).toEqual([]);
});
