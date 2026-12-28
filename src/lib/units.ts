import type { TemperatureUnit } from "./schemas";
import { toCelsius, toFahrenheit } from "./triage";

export const unitKey = "frostshield_unit_v1";

export function convertTemperature(value: number, from: TemperatureUnit, to: TemperatureUnit) {
  return to === "C" ? toCelsius(value, from) : toFahrenheit(value, from);
}

export function convertDelta(value: number, from: TemperatureUnit, to: TemperatureUnit) {
  const factor = from === to ? 1 : to === "C" ? 5 / 9 : 9 / 5;
  return Math.round(value * factor * 10) / 10;
}

export function rangesFor(unit: TemperatureUnit) {
  return unit === "C"
    ? { below: "<37.5°C", watch: "37.5–37.9°C", urgent: "≥38.0°C", fever: "38.0°C / 100.4°F" }
    : { below: "<99.5°F", watch: "99.5–100.3°F", urgent: "≥100.4°F", fever: "100.4°F / 38.0°C" };
}

// Use only on app-generated labels, never on notes or stored entries.
export function displayTemperatures(text: string, unit: TemperatureUnit) {
  return text.replace(/(\d+(?:\.\d+)?)°([FC])/g, (_, value: string, from: TemperatureUnit) =>
    convertTemperature(Number(value), from, unit).toFixed(1) + "°" + unit);
}
