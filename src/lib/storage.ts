import { FrostShieldStateSchema, type FrostShieldState } from "./schemas";
import { localDate } from "./visit";

export const STORAGE_KEY = "frostshield_state_v1";

export const BACKUP_LIMIT = 1_000_000;

// Retain the last recorded day, even when the app was closed for several days.
export function rollChecklist(state: FrostShieldState, now: Date): FrostShieldState {
  const today = localDate(now);
  if (state.checklistDate && state.checklistDate >= today) return state;
  const dated = { ...state, checklistDate: today, updatedAt: now.toISOString() };
  if (!state.checklistDate) return dated;
  return {
    ...dated,
    previousChecklistSummary: {
      date: state.checklistDate,
      completed: state.checklist.filter(item => item.checked).length,
      total: state.checklist.length,
    },
    checklist: state.checklist.map(item => item.checked
      ? { ...item, checked: false, updatedAt: dated.updatedAt }
      : item),
  };
}

export function exportBackup(state: FrostShieldState) {
  const clean = FrostShieldStateSchema.parse(state);
  return new Blob([JSON.stringify(clean)], { type: "application/json" });
}

export async function importBackup(file: Blob): Promise<FrostShieldState> {
  if (file.size > BACKUP_LIMIT) throw new Error("Backup exceeds the 1 MB limit.");
  let data: unknown;
  try {
    data = JSON.parse(await file.text(), (key, value: unknown) => {
      if (["__proto__", "prototype", "constructor"].includes(key)) {
        throw new Error("Unsupported property");
      }
      return value;
    });
  } catch {
    throw new Error("Cannot read this backup. Choose a valid JSON file.");
  }
  const parsed = FrostShieldStateSchema.safeParse(data);
  if (!parsed.success) throw new Error("Invalid FrostShield backup. Expected a version 1 record.");
  return parsed.data;
}

export function createSeededState(): FrostShieldState {
  const now = Date.now();
  const hoursAgo = (hours: number) => new Date(now - hours * 3_600_000).toISOString();
  const updatedAt = hoursAgo(0);
  const entry = { unit: "F", cycleDay: 8 } as const;

  return FrostShieldStateSchema.parse({
    schemaVersion: 1,
    checklistDate: localDate(new Date(now)),
    seeded: true,
    updatedAt,
    profile: { cycleDay: 8, tempUnitPreference: "F", updatedAt },
    logs: [
      { ...entry, id: "demo-3", timestamp: hoursAgo(1), temperature: 99.7,
        symptoms: ["fatigue"], notes: "Resting after the trip home." },
      { ...entry, id: "demo-2", timestamp: hoursAgo(4), temperature: 98.9,
        symptoms: ["cold_sensitivity"], notes: "Wore gloves outside." },
      { ...entry, id: "demo-1", timestamp: hoursAgo(8), temperature: 98.4, symptoms: [] },
    ],
    checklist: [
      ["hygiene", "Refill the hand soap", true],
      ["air_quality", "Check the air filter", false],
      ["visitors", "Confirm visitor plans", false],
      ["cold_protection", "Pack gloves and a scarf", true],
      ["emergency_prep", "Keep the oncology team's number handy", false],
    ].map(([category, label, checked]) => ({
      id: `demo-${category}`, category, label, checked, updatedAt,
    })),
  });
}

export function parseStoredState(raw: string | null): FrostShieldState | undefined {
  if (raw === null) return undefined;
  try {
    const result = FrostShieldStateSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}

// Never overwrite unreadable records on load. The UI must label seeded data as demo.
export function readStoredState(): FrostShieldState | undefined {
  try {
    return parseStoredState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return undefined;
  }
}

export function loadState(): FrostShieldState {
  return readStoredState() ?? createSeededState();
}

export function saveState(state: FrostShieldState): boolean {
  try {
    const result = FrostShieldStateSchema.safeParse(state);
    if (!result.success) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.data));
    return true;
  } catch {
    return false;
  }
}

export function resetToSeededState() {
  const state = createSeededState();
  return { state, persisted: saveState(state) };
}

export function clearAllData(): boolean {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
