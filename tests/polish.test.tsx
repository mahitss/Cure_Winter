import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { clinicNote } from "../src/components/ui/Handoff";
import TemperatureChart from "../src/components/ui/TemperatureChart";
import { createSeededState, exportBackup, importBackup } from "../src/lib/storage";
import { evaluateTriage } from "../src/lib/triage";

it("renders sorted, mixed-unit temperatures and both dashed thresholds", () => {
  const { logs } = createSeededState();
  logs[0] = { ...logs[0], unit: "C", temperature: 38 };
  const fahrenheit = renderToStaticMarkup(<TemperatureChart logs={logs} unit="F"/>);
  expect(fahrenheit).toMatch(/aria-label="Temperature trend.*98.4°F.*100.4°F/);
  expect(fahrenheit.match(/stroke-dasharray/g)).toHaveLength(2);
  const celsius = renderToStaticMarkup(<TemperatureChart logs={logs} unit="C"/>);
  expect(celsius).toMatch(/36.9°C.*38.0°C/);
  expect(celsius).toContain("37.5°C");
});

it("handles absent readings, one reading and simultaneous measurements", () => {
  const [one] = createSeededState().logs;
  const missing = { ...one, temperature: undefined };
  expect(renderToStaticMarkup(<TemperatureChart logs={[missing]} unit="F"/>)).toContain("No readings");
  expect(renderToStaticMarkup(<TemperatureChart logs={[one]} unit="F"/>)).toContain("Add another");
  expect(renderToStaticMarkup(<TemperatureChart logs={[one, one]} unit="F"/>)).not.toMatch(/NaN|Infinity/);
});

it("copies only handoff details, marking samples and deduplicating recent symptoms", () => {
  const state = createSeededState();
  state.profile.patientFirstName = "Private";
  state.profile.tempUnitPreference = "C";
  const latest = state.logs[0];
  const note = clinicNote({ state, recent: [latest, latest], alert: evaluateTriage(state.logs) });
  expect(note).toContain("Demo Data");
  expect(note).toContain("Cycle day: 8");
  expect(note).toContain("Watch");
  expect(note).toContain("37.6°C at " + latest.timestamp);
  expect(note.match(/Fatigue/g)).toHaveLength(1);
  expect(note).toContain("not a medical diagnosis");
  expect(note).not.toMatch(/Private|Resting|Cold sensitivity/);
});

it("handles an empty personal note", () => {
  const state = { ...createSeededState(), logs: [], seeded: false };
  const note = clinicNote({ state, recent: [], alert: evaluateTriage([]) });
  expect(note).toContain("temperature: Not recorded");
  expect(note).toContain("None recorded");
  expect(note).not.toContain("Demo Data");
});

it.each([true, false])("round trips a validated backup with seeded=%s", async seeded => {
  const state = { ...createSeededState(), seeded };
  expect(await importBackup(exportBackup(state))).toEqual(state);
});

it("rejects malformed, unsupported, injected and nested invalid input", async () => {
  const state = createSeededState();
  for (const raw of [
    "{", JSON.stringify({ ...state, schemaVersion: 2 }),
    JSON.stringify({ ...state, profile: { ...state.profile, extra: true } }),
    JSON.stringify({ ...state, logs: [{ ...state.logs[0], notes: "x".repeat(501) }] }),
    JSON.stringify(state).replace('{"schemaVersion"', '{"__proto__":{},"schemaVersion"'),
  ]) await expect(importBackup(new Blob([raw]))).rejects.toThrow();
});

it("rejects oversized files before reading their content and accepts exactly 1 MB", async () => {
  const raw = JSON.stringify(createSeededState()).padEnd(1_000_000);
  await expect(importBackup(new Blob([raw]))).resolves.toMatchObject({ schemaVersion: 1 });
  const oversized = new Blob([raw, "x"]);
  const text = vi.spyOn(oversized, "text");
  await expect(importBackup(oversized)).rejects.toThrow("1 MB");
  expect(text).not.toHaveBeenCalled();
});
