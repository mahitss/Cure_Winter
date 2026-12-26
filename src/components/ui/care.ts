import type { FrostShieldState, LogEntry, TemperatureUnit } from "../../lib/schemas";
import { toCelsius, toFahrenheit } from "../../lib/triage";

export type Care = {
  state: FrostShieldState;
  update: (changes: Partial<Pick<FrostShieldState, "logs" | "checklist" | "profile" | "questions">>) => void;
};

export function label(text: string) {
  return text[0].toUpperCase() + text.slice(1).replaceAll("_", " ");
}

export function reading(entry: LogEntry | undefined, unit: TemperatureUnit) {
  if (entry?.temperature === undefined) return "—";
  const convert = unit === "F" ? toFahrenheit : toCelsius;
  return convert(entry.temperature, entry.unit).toFixed(1) + "°" + unit;
}

export function time(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export function newId() {
  return crypto.getRandomValues(new Uint32Array(4)).join("-");
}
