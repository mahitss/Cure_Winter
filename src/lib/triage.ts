import type { LogEntry, SymptomTag, TemperatureUnit } from "./schemas";

export function toFahrenheit(value: number, unit: TemperatureUnit) {
  return Math.round((unit === "C" ? value * 9 / 5 + 32 : value) * 10) / 10;
}

export function toCelsius(value: number, unit: TemperatureUnit) {
  return Math.round((unit === "F" ? (value - 32) * 5 / 9 : value) * 10) / 10;
}

export interface TriageResult {
  level: "normal" | "watch" | "urgent";
  headline: string;
  reasons: string[];
  actionGuidance: string;
  disclaimer: string;
}

const redFlags: SymptomTag[] = ["shortness_of_breath", "confusion", "bleeding"];
const watchTags: SymptomTag[] = [
  "chills", "cough", "mouth_sores", "cold_sensitivity", "nausea", "pain",
];
const disclaimer =
  "Informational only — not a medical diagnosis; contact your oncology team for clinical advice";

function label(tag: SymptomTag) {
  return tag.replaceAll("_", " ");
}

// Pass a fixed reference time for reproducible evaluations of validated logs.
export function evaluateTriage(
  logs: readonly LogEntry[],
  latestWindowHours = 24,
  nowMs = Date.now(),
): TriageResult {
  const cutoff = nowMs - latestWindowHours * 3_600_000;
  if (!Number.isFinite(cutoff) || latestWindowHours < 0) {
    throw new RangeError("Expected a finite, non-negative time window and valid reference time");
  }

  const urgent = new Set<string>();
  const watch = new Set<string>();
  const symptoms = new Set<SymptomTag>();
  let hasRecent = false;

  for (const { timestamp, symptoms: tags, temperature, unit } of logs) {
    const time = Date.parse(timestamp);
    if (!(time >= cutoff && time <= nowMs)) continue;
    hasRecent = true;
    for (const tag of tags) symptoms.add(tag);
    if (temperature === undefined) continue;

    const threshold = unit === "F" ? 100.4 : 38;
    const lower = unit === "F" ? 99.5 : 37.5;
    if (temperature >= threshold) {
      urgent.add(`Temperature ${temperature}°${unit} reached or exceeded ${threshold}°${unit}.`);
    } else if (temperature >= lower) {
      watch.add(`Temperature ${temperature}°${unit} is in the watch range.`);
    }
  }

  for (const tag of redFlags) {
    if (symptoms.has(tag)) urgent.add(`Reported symptom: ${label(tag)}.`);
  }
  const active = watchTags.filter((tag) => symptoms.has(tag));
  if (active.length >= 2) watch.add(`Multiple symptoms: ${active.map(label).join(", ")}.`);

  if (urgent.size) {
    return {
      level: "urgent",
      headline: "Seek urgent medical help now",
      reasons: [...urgent, ...watch],
      actionGuidance: "For trouble breathing, new confusion or bleeding that will not stop, call local emergency services now. Otherwise call your oncology team immediately for urgent evaluation.",
      disclaimer,
    };
  }
  if (watch.size) {
    return {
      level: "watch",
      headline: "Review these changes with your oncology team",
      reasons: [...watch],
      actionGuidance: "Contact your oncology team for advice and follow your care plan.",
      disclaimer,
    };
  }
  return {
    level: "normal",
    headline: hasRecent ? "No alert triggered by recent entries" : "No recent entries to assess",
    reasons: [],
    actionGuidance: "These checks cannot rule out illness. Follow your care plan and contact your oncology team if you feel unwell.",
    disclaimer,
  };
}
