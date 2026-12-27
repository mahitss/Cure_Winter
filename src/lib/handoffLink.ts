import { z } from "zod";
import { LogEntrySchema, QuestionsSchema, TemperatureUnitSchema, type FrostShieldState } from "./schemas";

const shiftSchema = z.string().max(200).trim();
const snapshotSchema = z.strictObject({
  version: z.literal(1),
  at: z.iso.datetime(),
  demo: z.boolean(),
  unit: TemperatureUnitSchema,
  name: z.string().optional(),
  phone: z.string().optional(),
  questions: QuestionsSchema,
  shiftNote: shiftSchema.optional(),
  logs: z.array(LogEntrySchema).max(100),
});
export type Snapshot = z.infer<typeof snapshotSchema>;
const limit = 8000;
const oversized = "Snapshot too large for a link. Use the printed summary instead.";

function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function decode(text: string) {
  const bytes = Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0));
  if (encode(bytes) !== text) throw new Error("Invalid encoding");
  return bytes;
}

export async function createHandoff(state: FrostShieldState, anonymous: boolean, now = Date.now(), shiftNote = "") {
  const { patientFirstName: name, oncologyTeamPhone: phone, tempUnitPreference: unit } = state.profile;
  const logs = state.logs.filter(entry => {
    const age = now - Date.parse(entry.timestamp);
    return age >= 0 && age <= 86400000;
  }).sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  if (logs.length > 100) throw new RangeError(oversized);
  function sanitize(question: string) {
    if (!anonymous) return question;
    let clean = question;
    for (const field of [name, phone]) {
      if (field) clean = clean.replace(new RegExp(field.replace(/[.*+?^$()|[\]\\]/g, "\\$&"), "gi"), "…");
    }
    return clean.replace(/\+?\d[\d ().-]{5,}\d/g, "…");
  }
  const questions = (state.questions ?? []).map(sanitize);
  const note = sanitize(shiftSchema.parse(shiftNote));
  const data = snapshotSchema.parse({
    version: 1, at: new Date(now).toISOString(), demo: state.seeded, unit, questions, shiftNote: note || undefined,
    ...(anonymous ? {} : { name, phone }),
    logs: logs.map(({ timestamp, temperature, unit, symptoms }, i) =>
      ({ id: String(i), timestamp, temperature, unit, symptoms })),
  });
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  if (bytes.length > 5850) throw new RangeError(oversized);
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes);
  const raw = await crypto.subtle.exportKey("raw", key);
  return "#snapshot=" + encode(iv) + "." + encode(new Uint8Array(encrypted)) + "&k=" + encode(new Uint8Array(raw));
}

export async function openHandoff(hash: string): Promise<Snapshot> {
  if (hash.length > limit) throw new RangeError(oversized);
  const match = /^#snapshot=([\w-]{16})\.([\w-]{22,})&k=([\w-]{43})$/.exec(hash);
  if (!match) throw new Error("Invalid snapshot");
  const key = await crypto.subtle.importKey("raw", decode(match[3]), "AES-GCM", false, ["decrypt"]);
  const bytes = await crypto.subtle.decrypt({ name: "AES-GCM", iv: decode(match[1]) }, key, decode(match[2]));
  return snapshotSchema.parse(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
}
