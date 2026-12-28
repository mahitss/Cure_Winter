export const bagKey = "frostshield_gobag_v1";
export const items = [
  ["contact", "Oncology team contact", "कैंसर देखभाल टीम का नंबर"],
  ["medications", "Medication list on paper or phone", "दवाओं की सूची कागज़ या फ़ोन पर"],
  ["cycle", "Cycle date and treatment plan", "चक्र की तारीख और इलाज का विवरण"],
  ["thermometer", "Thermometer and spare battery", "थर्मामीटर और अतिरिक्त बैटरी"],
  ["mask", "Mask and hand sanitizer", "मास्क और हैंड सैनिटाइज़र"],
  ["layers", "Warm blanket or layers", "गर्म कंबल या गर्म कपड़े"],
] as const;
export type BagItem = typeof items[number][0];

export function parseBag(raw: string | null): BagItem[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(data) ? items.map(([key]) => key).filter(key => data.includes(key)) : [];
  } catch { return []; }
}

export function toggleItem(current: BagItem[], key: BagItem) {
  return current.includes(key) ? current.filter(value => value !== key) : [...current, key];
}
