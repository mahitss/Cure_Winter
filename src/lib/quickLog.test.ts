import { expect, it } from "vitest";
import { parseQuickLog } from "./quickLog";

const now = Date.parse("2026-12-15T13:00:00Z");
it.each(["38.6°C", "38.6C", "38.6", "38.6 c"])("reads %s as Celsius", input => {
  expect(parseQuickLog(input, now)).toMatchObject({ temperature: 38.6, unit: "C" });
});
it.each(["101°F", "101F", "101", "101 f"])("reads %s as Fahrenheit", input => {
  expect(parseQuickLog(input, now)).toMatchObject({ temperature: 101, unit: "F" });
});
it.each([["just now", 0], ["20m ago", 20], ["20 mins ago", 20], ["2h ago", 120],
  ["2 hours ago", 120], ["yesterday", 1440]] as const)("resolves %s", (time, minutes) => {
  expect(parseQuickLog("cough " + time, now)?.timestamp).toBe(new Date(now - minutes * 60000).toISOString());
});
it("maps aliases and preserves free text", () => {
  expect(parseQuickLog("temp 101.8 fever, SHIVERING and cough 20m ago after lunch", now))
    .toMatchObject({ symptoms: ["chills", "cough"], notes: "after lunch", when: "20m ago" });
  expect(parseQuickLog("no bleeding", now)).toMatchObject({ symptoms: [], notes: "no bleeding" });
  expect(parseQuickLog("resting at home", now)?.notes).toBe("resting at home");
});
it.each(["", "   ", "45°F", "150", "38C 102F", "20m ago", "12345"])("rejects invalid input [%s]", input => {
  expect(parseQuickLog(input, now)).toBeNull();
});
