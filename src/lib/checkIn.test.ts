import { expect, test } from "vitest";
import { lastCheck, summaryLogs } from "./checkIn";
import type { LogEntry } from "./schemas";

const now = Date.parse("2026-12-27T02:30:00Z");
const hour = 3_600_000;
const reading = (age: number): LogEntry => ({
  id: String(age), timestamp: new Date(now - age).toISOString(),
  temperature: 98.6, unit: "F", symptoms: [],
});

test("no elapsed badge without a recorded temperature", () => {
  expect(lastCheck([], now, "en")).toBeUndefined();
  expect(lastCheck([reading(-hour), { ...reading(0), temperature: undefined }], now, "hi")).toBeUndefined();
});

test("elapsed minutes round down and ignore later notes", () => {
  expect(lastCheck([reading(59_999)], now, "en")?.text).toBe("Just now");
  const logs = [{ ...reading(0), temperature: undefined }, reading(38 * 60_000), reading(hour)];
  expect(lastCheck(logs, now, "en")?.text).toBe("38 min ago");
  expect(lastCheck(logs, now, "hi")?.text).toBe("38 मिनट पहले");
});

test("hours and days use elapsed time across midnight", () => {
  expect(lastCheck([reading(3 * hour)], now, "en")?.text).toBe("3h ago");
  expect(lastCheck([reading(3 * hour)], now, "hi")?.text).toBe("3 घंटे पहले");
  expect(lastCheck([reading(25 * hour)], now, "en")?.text).toBe("1d ago");
  expect(lastCheck([reading(25 * hour)], now, "hi")?.text).toBe("1 दिन पहले");
});

test("the informational highlight starts strictly after eight hours", () => {
  expect(lastCheck([reading(8 * hour)], now, "en")?.reminder).toBe(false);
  expect(lastCheck([reading(8 * hour + 1)], now, "hi")?.reminder).toBe(true);
});

test("summary ranges include the exact lower boundary and exclude future timestamps", () => {
  const logs = [-1, 0, 72 * hour, 72 * hour + 1, 168 * hour, 168 * hour + 1].map(reading);
  expect(summaryLogs(logs, "hours72", now)).toEqual(logs.slice(1, 3));
  expect(summaryLogs(logs, "days7", now)).toEqual(logs.slice(1, 5));
  expect(summaryLogs(logs, "all", now)).toEqual(logs.slice(1));
});

test("summary keeps symptom-only entries and leaves the source untouched", () => {
  const note = { ...reading(hour), temperature: undefined, notes: "Clinic" };
  const logs = Object.freeze([note, reading(200 * hour)]);
  expect(summaryLogs(logs, "hours72", now)).toEqual([note]);
  expect(summaryLogs(logs, "all", now)).toEqual(logs);
  expect(summaryLogs([], "all", now)).toEqual([]);
});
