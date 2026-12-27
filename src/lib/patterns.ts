import type { LogEntry } from "./schemas";
import { evaluateTriage } from "./triage";

export interface PatternInsight {
  id: "sustained" | "rebound" | "gap" | "declining";
  severity: "watch" | "info";
  title: string;
  detail: string;
}

const hour = 3_600_000;

// Work on the chart's 24-hour window. Symptom-only alerts cannot elevate a reading.
export function patternInsights(logs: readonly LogEntry[]): PatternInsight[] {
  const points = logs.flatMap(log => {
    if (log.temperature === undefined) return [];
    const time = Date.parse(log.timestamp);
    const elevated = evaluateTriage([{ ...log, symptoms: [] }], 24, time).level !== "normal";
    // Keep full precision for differences across units.
    const value = log.unit === "C" ? log.temperature * 1.8 + 32 : log.temperature;
    return [{ time, elevated, value }];
  }).sort((a, b) => a.time - b.time);
  if (points.length < 2) return [];

  const latest = points[points.length - 1];
  const previous = points[points.length - 2];
  let run = 0;
  let longest = 0;
  let declines = 0;
  let dropStart: number | undefined;
  let trough = Infinity;
  let rebound = false;
  for (const [i, point] of points.entries()) {
    run = point.elevated ? run + 1 : 0;
    longest = Math.max(longest, run);
    const prior = points[i - 1];
    if (!prior) continue;
    if (point.value < prior.value) {
      if (declines || prior.elevated) declines++;
      if (prior.elevated && point.value < trough) {
        dropStart = prior.time;
        trough = point.value;
      } else if (dropStart !== undefined) {
        trough = Math.min(trough, point.value);
      }
    } else {
      declines = 0;
    }
    if (dropStart !== undefined && point.time - dropStart <= 24 * hour &&
        point.value - trough >= 1 - 1e-9) rebound = true;
  }

  const insights: PatternInsight[] = [];
  if (longest >= 3) insights.push({
    id: "sustained", severity: "watch", title: "Sustained elevation",
    detail: longest + " consecutive readings were in the Watch or Urgent range.",
  });
  if (rebound) insights.push({
    id: "rebound", severity: "watch", title: "Rebound spike",
    detail: "After a drop, temperature rose by at least 1°F within 24 hours.",
  });
  if (latest.elevated && latest.time - previous.time > 8 * hour) insights.push({
    id: "gap", severity: "watch", title: "Check-in gap",
    detail: "Over 8 hours separated the latest elevated reading and the previous check.",
  });
  if (declines >= 2) insights.push({
    id: "declining", severity: "info", title: "Trending down",
    detail: "The last " + declines + " readings declined after an elevated reading.",
  });
  return insights.slice(0, 2);
}
