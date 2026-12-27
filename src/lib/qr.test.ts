import { expect, it } from "vitest";
import { qrLayout, qrMatrix, quietZone } from "./qr";
import { createHandoff, openHandoff } from "./handoffLink";
import { createSeededState } from "./storage";

it("keeps four white modules per edge and integer sizing at fractional widths", () => {
  expect(quietZone).toBe(4);
  expect(qrLayout(97, 820)).toEqual({ size: 105, pixels: 525 });
  expect(qrLayout(97, 329.75)).toEqual({ size: 105, pixels: 315 });
  expect(qrLayout(177, 184.9).pixels).toBe(0);
});

it("selects byte-mode versions and refuses oversized UTF-8 without truncation", () => {
  expect(qrMatrix("A".repeat(17))).toHaveLength(21);
  expect(qrMatrix("A".repeat(18))).toHaveLength(25);
  expect(qrMatrix("x".repeat(2953))).toHaveLength(177);
  expect(qrMatrix("x".repeat(2954))).toBeNull();
  expect(qrMatrix("雪".repeat(985))).toBeNull();
});

it("encodes a URL deterministically with finder patterns and no unfilled cells", () => {
  const url = "https://example.org/#snapshot=demo&k=example";
  const matrix = qrMatrix(url)!;
  expect(matrix).toEqual(qrMatrix(url));
  expect(matrix[0].slice(0, 8).join("")).toBe("11111110");
  expect(matrix[3].slice(0, 8).join("")).toBe("10111010");
  expect(matrix.flat().every(bit => bit === 0 || bit === 1)).toBe(true);
});

it("round trips 200 characters, rejects 201 and accepts missing shift notes", async () => {
  const state = createSeededState();
  const note = "a".repeat(200);
  const hash = await createHandoff(state, true, Date.now(), note);
  expect((await openHandoff(hash)).shiftNote).toBe(note);
  await expect(createHandoff(state, true, Date.now(), note + "x")).rejects.toThrow();
  expect((await openHandoff(await createHandoff(state, true))).shiftNote).toBeUndefined();
});

it("applies the selected privacy mode to the shift note", async () => {
  const state = createSeededState();
  state.profile.patientFirstName = "Taylor";
  state.profile.oncologyTeamPhone = "+12025550144";
  const note = "Checked Taylor at 10 PM. Call +12025550144.";
  const snapshot = async (anonymous: boolean) => openHandoff(await createHandoff(state, anonymous, Date.now(), note));
  expect((await snapshot(true)).shiftNote).not.toMatch(/Taylor|12025550144/);
  expect((await snapshot(false)).shiftNote).toBe(note);
});
