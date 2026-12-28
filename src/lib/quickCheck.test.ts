import { expect, it } from "vitest";
import { quickCheck, trendDelta } from "./quickCheck";

const now = Date.UTC(2026, 11, 26);
it("computes the last signed change at display precision", () => {
  expect(trendDelta([])).toBeNull();
  expect(trendDelta([{ value: 37 }])).toBeNull();
  for (const [value, expected] of [[37.1, 0.1], [37, 0], [36.6, -0.4]]) {
    expect(trendDelta([{ value: 38 }, { value: 37 }, { value }])).toBe(expected);
  }
});

it("uses bands without reporting a fabricated reading", () => {
  expect(quickCheck([], "below", [], now).level).toBe("normal");
  expect(quickCheck([], "watch", [], now).level).toBe("watch");
  expect(quickCheck([], "urgent", [], now)).toMatchObject({ level: "urgent", reasons: [] });
  expect(quickCheck([], "none", ["confusion"], now).level).toBe("urgent");
  expect(quickCheck([], "none", ["cough", "chills"], now).level).toBe("watch");
});

it("retains recent risk without changing the log or reviving expired readings", () => {
  const logs = Object.freeze([{ id: "1", temperature: 38, unit: "C" as const,
    symptoms: [], timestamp: new Date(now).toISOString() }]);
  expect(quickCheck(logs, "latest", [], now).level).toBe("urgent");
  expect(quickCheck(logs, "below", [], now).level).toBe("urgent");
  expect(quickCheck(logs, "none", [], now + 86400001).level).toBe("normal");
});
