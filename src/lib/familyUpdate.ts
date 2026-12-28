import { reading } from "../components/ui/care";
import { lastCheck } from "./checkIn";
import { dictionary, type Language } from "./i18n";
import type { FrostShieldState } from "./schemas";
import { evaluateTriage } from "./triage";
import { visitCountdown } from "./visit";

// Only explicitly selected fields belong in the clipboard text.
export function familyUpdate(state: FrostShieldState, now: number, lang: Language, unit = state.profile.tempUnitPreference) {
  const t = dictionary[lang];
  const { profile } = state;
  const logs = [...state.logs].sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  const check = lastCheck(logs, now, lang);
  const recent = logs.filter(log => {
    const age = now - Date.parse(log.timestamp);
    return age >= 0 && age <= 86_400_000;
  });
  const symptoms = [...new Set(recent.flatMap(log => log.symptoms))];
  const { level } = evaluateTriage(recent, 24, now);
  const lines = [
    "FrostShield · " + (state.seeded ? t.sample : t.family),
    t.alertHistory + ": " + t[level],
    t.latest + ": " + (check
      ? reading(check.entry, unit) + " · " + check.text
      : t.missing),
  ];
  if (symptoms.length) lines.push(t.symptoms + " (" + t.last + "): " + symptoms.map(tag => t[tag]).join(", "));
  if (profile.cycleDay) lines.push(t.cycle + ": " + profile.cycleDay);
  if (profile.nextVisitDate) lines.push(t.visit + ": " + visitCountdown(profile.nextVisitDate, new Date(now), lang));
  lines.push(t.disclaimer);
  return lines.join("\n");
}

export const careActions = ["warmFluids", "rested", "rechecked", "contacted"] as const;

export function appendAction(notes: string, action: typeof careActions[number], lang: Language) {
  const parts = notes.split(/[;,\n.।]/).map(part => part.trim().toLowerCase());
  if (Object.values(dictionary).some(t => parts.includes(t[action].toLowerCase()))) return notes;
  const next = notes + (notes.trim() ? "\n" : "") + dictionary[lang][action];
  return next.length <= 500 ? next : notes;
}
