import { LogEntrySchema, type SymptomTag, type TemperatureUnit } from "./schemas";

const terms: Record<SymptomTag, RegExp> = {
  chills: /\b(?:chills?|shivering|shivers)\b/gi,
  cough: /\bcough(?:ing)?\b/gi,
  shortness_of_breath: /\b(?:shortness of breath|short of breath|breathless|trouble breathing)\b/gi,
  fatigue: /\b(?:fatigue|tired|exhausted)\b/gi,
  mouth_sores: /\bmouth (?:sores?|ulcers?)\b/gi,
  cold_sensitivity: /\b(?:cold sensitivity|sensitive to cold)\b/gi,
  nausea: /\b(?:nausea|nauseous)\b/gi,
  confusion: /\b(?:confusion|confused)\b/gi,
  bleeding: /\bbleeding\b/gi,
  pain: /\b(?:pain|aches?)\b/gi,
};

export interface QuickDraft {
  temperature?: number;
  unit?: TemperatureUnit;
  symptoms: SymptomTag[];
  notes: string;
  timestamp: string;
  when: string;
}

export function parseQuickLog(text: string, now = Date.now()): QuickDraft | null {
  let notes = text.trim();
  if (!notes || notes.length > 500 || !Number.isFinite(now)) return null;
  const times = [...notes.matchAll(/\b(just now|yesterday|(\d+)\s*(m(?:in(?:ute)?s?)?|h(?:ou)?rs?|h)\s+ago)\b/gi)];
  if (times.length > 1) return null;
  const [relative] = times;
  const date = new Date(now);
  let when = "just now";
  if (relative) {
    if (relative[2]) {
      const hours = /^h/i.test(relative[3]);
      date.setTime(now - Number(relative[2]) * (hours ? 3_600_000 : 60_000));
      when = relative[2] + (hours ? "h" : "m") + " ago";
    } else if (/yesterday/i.test(relative[0])) {
      date.setDate(date.getDate() - 1);
      when = "yesterday";
    }
    notes = notes.replace(relative[0], " ");
  }
  if (!Number.isFinite(date.getTime())) return null;
  const timestamp = date.toISOString();
  const readings = [...notes.matchAll(/(?<![\w.+-])(\d{2,3}(?:\.\d+)?)\s*(?:°\s*)?([fc])?\b(?!\.\d|\s*(?:mg|ml|mins?|hours?)\b)/gi)];
  if (readings.length > 1) return null;
  const [reading] = readings;
  let temperature: number | undefined;
  let unit: TemperatureUnit | undefined;
  if (reading) {
    temperature = Number(reading[1]);
    const units: TemperatureUnit[] = ["F", "C"];
    unit = units.find(candidate => (!reading[2] || reading[2].toUpperCase() === candidate) &&
      LogEntrySchema.safeParse({ id: "draft", timestamp, temperature, unit: candidate, symptoms: [] }).success);
    if (!unit) return null;
    notes = notes.replace(reading[0], " ").replace(/\b(?:temp(?:erature)?|fever)\b:?/gi, " ");
  } else if (/^[+-]?[\d.]+\s*°?[fc]?$/i.test(notes.trim())) return null;

  const symptoms: SymptomTag[] = [];
  // Keep negated phrases in the original notes for manual review.
  if (!/\b(?:no|not|without|denies|denied|never)\b/i.test(notes)) {
    for (const tag of Object.keys(terms) as SymptomTag[]) {
      const rest = notes.replace(terms[tag], " ");
      if (rest !== notes) symptoms.push(tag);
      notes = rest;
    }
  }
  if (reading || symptoms.length) {
    notes = notes.replace(/^(?:[\s,;:]+|\band\b)+|(?:[\s,;:]+|\band\b)+$/gi, "").replace(/\s+/g, " ");
  }
  notes = notes.trim();
  if (!notes && !symptoms.length && !reading) return null;
  return { temperature, unit, symptoms, notes, timestamp, when };
}
