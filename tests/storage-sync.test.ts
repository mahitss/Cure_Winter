import { expect, it } from "vitest";
import { createSeededState, parseStoredState } from "../src/lib/storage";

it("accepts a validated update and preserves the incoming record", () => {
  const record = createSeededState();
  record.seeded = false;
  record.questions = ["What should I bring?"];
  expect(parseStoredState(JSON.stringify(record))).toEqual(record);
});

it("accepts a v1 event without optional fields", () => {
  const record = createSeededState();
  delete record.checklistDate;
  expect(parseStoredState(JSON.stringify(record))).toEqual(record);
});

it.each([null, "", "{", "null", "[]", "false", '{"schemaVersion":1}'])(
  "ignores missing or malformed event data %j without generating a demo", raw => {
    expect(parseStoredState(raw)).toBeUndefined();
  },
);

it("rejects unsupported versions, unknown keys and corrupt nested fields", () => {
  const record = createSeededState();
  for (const patch of [
    { schemaVersion: 2 }, { extra: true }, { ["__proto__"]: {} },
    { checklist: [{ ...record.checklist[0], checked: "yes" }] },
    { logs: [{ ...record.logs[0], notes: "x".repeat(501) }] },
  ]) {
    expect(parseStoredState(JSON.stringify({ ...record, ...patch }))).toBeUndefined();
  }
});
