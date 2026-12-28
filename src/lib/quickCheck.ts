import type { LogEntry, SymptomTag } from "./schemas";
import { evaluateTriage } from "./triage";

export type Band = "latest" | "below" | "watch" | "urgent" | "none";

export function quickCheck(recent: readonly LogEntry[], band: Band, symptoms: SymptomTag[], now: number) {
  // Range boundaries are evaluation inputs only. Never present them as measured readings.
  const temperature = band === "urgent" ? 100.4 : band === "watch" ? 99.5 : undefined;
  const result = evaluateTriage([...recent, {
    id: "check", timestamp: new Date(now).toISOString(), unit: "F", temperature, symptoms,
  }], 24, now);
  return { ...result, reasons: [] };
}

// Chart points are chronological and already converted to the display unit.
export function trendDelta(points: readonly { value: number }[]) {
  const previous = points.at(-2), latest = points.at(-1);
  return latest && previous ? Math.round((latest.value - previous.value) * 10) / 10 : null;
}
