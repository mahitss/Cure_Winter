import { afterEach, expect, it, vi } from "vitest";
import { FrostShieldStateSchema, LogEntrySchema } from "../schemas";
import {
  STORAGE_KEY, clearAllData, createSeededState, loadState, resetToSeededState, saveState,
} from "../storage";
import { evaluateTriage } from "../triage";

function browser() {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  };
  vi.stubGlobal("window", { localStorage: storage });
  return { data, storage };
}

afterEach(() => vi.unstubAllGlobals());

it("loads a fresh anonymous watch demo without persisting on read", () => {
  const { data } = browser();
  const state = loadState();
  expect(state.seeded).toBe(true);
  expect(state.profile.patientFirstName).toBeUndefined();
  expect(state.profile.cycleDay).toBe(8);
  expect(state.logs).toHaveLength(3);
  expect(state.checklist).toHaveLength(5);
  expect(evaluateTriage(state.logs).level).toBe("watch");
  expect(data.size).toBe(0);
});

it("writes validated, trimmed fields and round trips a non-demo state", () => {
  const { data } = browser();
  const state = createSeededState();
  state.seeded = false;
  state.logs[0].notes = "  hello  ";
  expect(saveState(state)).toBe(true);
  expect(JSON.parse(data.get("frostshield_state_v1")!).logs[0].notes).toBe("hello");
  expect(loadState()).toEqual(FrostShieldStateSchema.parse(state));
});

it.each(["{bad", "null", '{"schemaVersion":2}', '{"schemaVersion":1}'])(
  "falls back without replacing invalid data %s", (raw) => {
    const { data } = browser();
    data.set(STORAGE_KEY, raw);
    expect(loadState().seeded).toBe(true);
    expect(data.get(STORAGE_KEY)).toBe(raw);
  },
);

it("rejects invalid writes and preserves the previous snapshot", () => {
  browser();
  const state = createSeededState();
  state.seeded = false;
  state.logs[0].notes = "a".repeat(500);
  expect(saveState(state)).toBe(true);
  state.logs[0].notes += "a";
  expect(saveState(state)).toBe(false);
  expect(loadState().logs[0].notes).toHaveLength(500);
});

it("validates nested records and unit-specific bounds", () => {
  const state = createSeededState();
  const entry = state.logs[0];
  for (const fields of [
    { id: " " }, { timestamp: "yesterday" }, { temperature: 37, unit: "F" },
    { temperature: 99, unit: "C" }, { temperature: Infinity }, { cycleDay: 0 },
    { cycleDay: 1.5 }, { symptoms: ["unknown"] }, { unit: "K" },
  ]) {
    expect(LogEntrySchema.safeParse({ ...entry, ...fields }).success).toBe(false);
  }
  for (const fields of [
    { schemaVersion: 2 }, { profile: { ...state.profile, updatedAt: "invalid" } },
    { checklist: [{ ...state.checklist[0], checked: "yes" }] },
  ]) {
    expect(FrostShieldStateSchema.safeParse({ ...state, ...fields }).success).toBe(false);
  }
});

it("handles SSR, missing storage and blocked property access", () => {
  for (const target of [undefined, {}, {
    get localStorage() { throw new Error("blocked"); },
  }]) {
    vi.stubGlobal("window", target);
    expect(loadState().seeded).toBe(true);
    expect(saveState(createSeededState())).toBe(false);
    expect(resetToSeededState().persisted).toBe(false);
    expect(clearAllData()).toBe(false);
  }
});

it("reports quota failures without clearing saved data", () => {
  const { storage } = browser();
  const state = { ...createSeededState(), seeded: false };
  saveState(state);
  storage.setItem = () => { throw new Error("QuotaExceededError"); };
  expect(saveState(createSeededState())).toBe(false);
  expect(loadState()).toEqual(state);
});

it("resets and clears only the versioned application key", () => {
  const { data } = browser();
  data.set("other", "keep");
  saveState({ ...createSeededState(), seeded: false, logs: [] });
  const reset = resetToSeededState();
  expect(reset.persisted).toBe(true);
  expect(loadState()).toEqual(reset.state);
  expect(reset.state.seeded).toBe(true);
  expect(reset.state.logs).toHaveLength(3);
  expect(clearAllData()).toBe(true);
  expect(data).toEqual(new Map([["other", "keep"]]));
});
