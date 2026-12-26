import { expect, it } from "vitest";
import { evaluateTriage, toCelsius, toFahrenheit } from "../triage";
import type { LogEntry, TemperatureUnit } from "../schemas";

const now = Date.parse("2026-12-26T12:00:00Z");
const hour = 3_600_000;
function log(fields: Partial<LogEntry> = {}, age = 0): LogEntry {
  return {
    id: "sample", timestamp: new Date(now - age).toISOString(),
    unit: "F", symptoms: [], ...fields,
  };
}

it("converts in both directions and rounds even same-unit readings", () => {
  expect(toFahrenheit(38, "C")).toBe(100.4);
  expect(toCelsius(100.4, "F")).toBe(38);
  expect(toCelsius(100.3, "F")).toBe(37.9);
  expect(toFahrenheit(37.9, "C")).toBe(100.2);
  expect(toCelsius(36.66, "C")).toBe(36.7);
  expect(toFahrenheit(98.64, "F")).toBe(98.6);
});

const cases: [TemperatureUnit, number, string][] = [
  ["F", 99.4, "normal"], ["F", 99.5, "watch"], ["F", 100.3, "watch"],
  ["F", 100.39, "watch"], ["F", 100.4, "urgent"], ["F", 102, "urgent"],
  ["C", 37.4, "normal"], ["C", 37.5, "watch"], ["C", 37.9, "watch"],
  ["C", 37.99, "watch"], ["C", 38, "urgent"], ["C", 39, "urgent"],
];
it.each(cases)("%s %d triggers %s without display rounding", (unit, temperature, level) => {
  const result = evaluateTriage([log({ temperature, unit })], 24, now);
  expect(result.level).toBe(level);
  expect(result.disclaimer).toContain("not a medical diagnosis");
  expect(result.actionGuidance).toContain("oncology team");
  if (level !== "normal") expect(result.reasons.join()).toContain(`${temperature}°${unit}`);
});

it.each(["shortness_of_breath", "confusion", "bleeding"] as const)(
  "flags %s even without a reading", (tag) => {
    const result = evaluateTriage([log({ symptoms: [tag] })], 24, now);
    expect(result.level).toBe("urgent");
    expect(result.reasons.join()).toContain(tag.replaceAll("_", " "));
    expect(result.actionGuidance).toContain("emergency services");
  },
);

it("counts distinct eligible symptoms across recent entries", () => {
  const a = log({ symptoms: ["chills", "fatigue", "chills"] });
  const b = log({ symptoms: ["cough"] }, hour);
  expect(evaluateTriage([a, a], 24, now).level).toBe("normal");
  expect(evaluateTriage([a, b], 24, now).level).toBe("watch");
  expect(evaluateTriage([a, b], 0.5, now).level).toBe("normal");
  expect(evaluateTriage([log({ symptoms: ["cold_sensitivity", "mouth_sores"] })], 24, now).level).toBe("watch");
});

it("prioritizes urgent findings and preserves explanations", () => {
  const result = evaluateTriage([
    log({ symptoms: ["pain", "nausea"], temperature: 99.8 }),
    log({ symptoms: ["bleeding"], temperature: 101 }, hour),
  ], 24, now);
  expect(result.level).toBe("urgent");
  expect(result.reasons).toHaveLength(4);
});

it("includes the exact cutoff and ignores stale or future entries", () => {
  const hot = { temperature: 101 };
  expect(evaluateTriage([log(hot, 24 * hour)], undefined, now).level).toBe("urgent");
  const stale = log({ ...hot, symptoms: ["confusion"] }, 24 * hour + 1);
  expect(evaluateTriage([stale, log(hot, -1)], 24, now)).toEqual(evaluateTriage([], 24, now));
  expect(evaluateTriage([], 24, now)).toMatchObject({
    level: "normal", reasons: [], headline: expect.stringContaining("No recent entries"),
  });
  expect(() => evaluateTriage([], -1, now)).toThrow(RangeError);
});
