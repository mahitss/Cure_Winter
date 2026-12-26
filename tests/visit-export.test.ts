import { expect, it } from "vitest";
import { csvCell, logsCsv } from "../src/lib/csv";
import { visitCountdown } from "../src/lib/visit";
import { FrostShieldStateSchema, QuestionsSchema } from "../src/lib/schemas";
import { createSeededState, exportBackup, importBackup } from "../src/lib/storage";

it.each(["=1+1", "+2", "-3", "@SUM(A1)", "\tvalue", "\rvalue", "\nnext", "  =SUM(B1)"])(
  "prefixes a spreadsheet-sensitive cell %j", value => {
    expect(csvCell(value)).toBe('"\'' + value + '"');
  },
);

it("quotes CSV delimiters, newlines and nested quotes without changing the source", () => {
  const log = {
    ...createSeededState().logs[0], notes: 'First, "quoted"\nnext', temperature: undefined,
  };
  const csv = logsCsv([log]);
  expect(csv).toBe('Timestamp,Temperature,Unit,Symptoms,Cycle Day,Notes\r\n' +
    '"' + log.timestamp + '","","F","fatigue","8","First, ""quoted""\nnext"\r\n');
  expect(log.notes).toBe('First, "quoted"\nnext');
});

it("imports an earlier v1 snapshot without the visit or questions", async () => {
  const legacy = {
    schemaVersion: 1, seeded: false, updatedAt: "2026-12-10T00:00:00Z",
    profile: { cycleDay: 2, tempUnitPreference: "C", updatedAt: "2026-12-10T00:00:00Z" },
    logs: [], checklist: [],
  };
  expect(await importBackup(new Blob([JSON.stringify(legacy)]))).toEqual(legacy);
});

it("round trips visit dates and trimmed questions with the v1 backup", async () => {
  const state = createSeededState();
  state.questions = ["  What should I bring?  "];
  state.profile.nextVisitDate = "2027-01-04";
  const restored = await importBackup(exportBackup(state));
  expect(restored.questions).toEqual(["What should I bring?"]);
  expect(restored.profile.nextVisitDate).toBe("2027-01-04");
  state.profile.nextVisitDate = "2027-02-29";
  expect(FrostShieldStateSchema.safeParse(state).success).toBe(false);
});

it("limits questions to 20 nonblank entries of at most 200 characters each", () => {
  expect(QuestionsSchema.safeParse(Array(20).fill("x".repeat(200))).success).toBe(true);
  for (const value of [["  "], ["x".repeat(201)], Array(21).fill("hello")]) {
    expect(QuestionsSchema.safeParse(value).success).toBe(false);
  }
});

it("counts local calendar dates at midnight, across years and on past visits", () => {
  const now = new Date(2026, 11, 31, 23, 59);
  expect(visitCountdown("2026-12-31", now)).toBe("Today · Dec 31, 2026");
  expect(visitCountdown("2027-01-01", now)).toBe("In 1 day · Jan 1, 2027");
  expect(visitCountdown("2027-01-04", now)).toBe("In 4 days · Jan 4, 2027");
  expect(visitCountdown("2026-12-30", now)).toBe("Dec 30, 2026");
});
