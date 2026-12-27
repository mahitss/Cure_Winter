import { expect, it } from "vitest";
import type { LogEntry } from "./schemas";
import { patternInsights } from "./patterns";

function row(hour: number, temperature: number, unit: "F" | "C" = "F"): LogEntry {
  return { id: String(hour), timestamp: new Date(hour * 3600000).toISOString(), temperature, unit, symptoms: [] };
}
const ids = (...rows: LogEntry[]) => patternInsights(rows).map(p => p.id);

it("requires history", () => {
  expect(ids()).toEqual([]);
  expect(ids(row(1, 102))).toEqual([]);
});
it("uses temperature thresholds across units independent of symptoms and order", () => {
  expect(ids(row(3, 101), row(1, 37.5, "C"), row(2, 99.5))).toEqual(["sustained"]);
  expect(ids(row(1, 100), { ...row(2, 99), symptoms: ["bleeding"] }, row(3, 99.5))).toEqual([]);
});
it("detects an inclusive one-degree rebound in 24 hours", () => {
  expect(ids(row(0, 100), row(20, 98.6), row(24, 99.6))).toEqual(["rebound"]);
  expect(ids(row(0, 100), row(20, 98.6), row(25, 99.6))).toEqual([]);
  expect(ids(row(0, 38, "C"), row(1, 37, "C"), row(2, 37.5, "C"))).toEqual([]);
  expect(ids(row(0, 38, "C"), row(1, 37, "C"), row(2, 37.6, "C"))).toEqual(["rebound"]);
});
it("requires over eight hours and an elevated latest temperature", () => {
  expect(ids(row(1, 98), row(9, 100))).toEqual([]);
  expect(ids(row(1, 98), row(10, 100))).toEqual(["gap"]);
  expect(ids(row(1, 100), row(10, 98))).toEqual([]);
});
it("distinguishes two successive declines from a single drop", () => {
  expect(ids(row(0, 101), row(1, 99))).toEqual([]);
  expect(ids(row(0, 101), row(1, 99), row(2, 98))).toEqual(["declining"]);
  expect(ids(row(0, 102), row(1, 101), row(10, 100))).toEqual(["sustained", "gap"]);
});
