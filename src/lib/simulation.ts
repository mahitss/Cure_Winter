import type { LogEntry, SymptomTag } from "./schemas";
import { evaluateTriage } from "./triage";
import { patternInsights } from "./patterns";

export function simulateAlert(temperature: number, symptoms: readonly SymptomTag[], showPattern = false) {
  const readings = showPattern ? [99.6, 99.8, temperature] : [temperature];
  const now = 86400000;
  const sample: LogEntry[] = readings.map((value, i) => ({
    timestamp: new Date(now - (readings.length - i - 1) * 3600000).toISOString(),
    id: "sample-" + i, temperature: value, unit: "F",
    symptoms: i === readings.length - 1 ? [...symptoms] : [],
  }));
  return { verdict: evaluateTriage(sample, 24, now), insights: patternInsights(sample) };
}
