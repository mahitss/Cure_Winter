import { z } from "zod";

const id = z.string().trim().min(1);
const instant = z.iso.datetime({ offset: true }).refine(
  (value) => Number.isFinite(Date.parse(value)),
  "Expected a timestamp with a valid time zone",
);
const cycleDay = z.int().positive().optional();

export const TemperatureUnitSchema = z.enum(["F", "C"]);
export const SymptomTagSchema = z.enum([
  "chills", "cough", "shortness_of_breath", "fatigue", "mouth_sores",
  "cold_sensitivity", "nausea", "confusion", "bleeding", "pain",
]);

export const LogEntrySchema = z.strictObject({
  id,
  timestamp: instant,
  temperature: z.number().optional(),
  unit: TemperatureUnitSchema,
  symptoms: z.array(SymptomTagSchema),
  notes: z.string().trim().max(500).optional(),
  cycleDay,
}).refine(({ temperature, unit }) => {
  if (temperature === undefined) return true;
  // Broad input sanity bounds only. Alert thresholds live in triage.ts.
  return unit === "C"
    ? temperature >= 25 && temperature <= 45
    : temperature >= 77 && temperature <= 113;
}, { path: ["temperature"], message: "Check the temperature and selected unit" });

export const ChecklistItemSchema = z.strictObject({
  id,
  category: z.enum(["hygiene", "air_quality", "visitors", "cold_protection", "emergency_prep"]),
  label: z.string().trim().min(1),
  checked: z.boolean(),
  updatedAt: instant,
});

export const CareProfileSchema = z.strictObject({
  nextVisitDate: z.iso.date().optional(),
  patientFirstName: z.string().trim().optional(),
  cycleDay,
  oncologyTeamPhone: z.string().trim().optional(),
  tempUnitPreference: TemperatureUnitSchema,
  updatedAt: instant,
});

export const QuestionsSchema = z.array(z.string().trim().min(1).max(200)).max(20);

export const FrostShieldStateSchema = z.strictObject({
  checklistDate: z.iso.date().optional(),
  previousChecklistSummary: z.strictObject({
    date: z.iso.date(),
    completed: z.int().nonnegative(),
    total: z.int().nonnegative(),
  }).refine(summary => summary.completed <= summary.total).optional(),
  questions: QuestionsSchema.optional(),
  schemaVersion: z.literal(1),
  profile: CareProfileSchema,
  logs: z.array(LogEntrySchema),
  checklist: z.array(ChecklistItemSchema),
  seeded: z.boolean(),
  updatedAt: instant,
});

export type TemperatureUnit = z.infer<typeof TemperatureUnitSchema>;
export type SymptomTag = z.infer<typeof SymptomTagSchema>;
export type LogEntry = z.infer<typeof LogEntrySchema>;
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;
export type CareProfile = z.infer<typeof CareProfileSchema>;
export type FrostShieldState = z.infer<typeof FrostShieldStateSchema>;
