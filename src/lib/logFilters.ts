import type { LogEntry, SymptomTag } from "./schemas";
import { evaluateTriage } from "./triage";

export type LogFilters = {
  alertsOnly: boolean;
  symptoms: SymptomTag[];
  query: string;
};

export function filterLogs(logs: LogEntry[], filters: LogFilters, labels?: Partial<Record<LogEntry["symptoms"][number], string>>) {
  const query = filters.query.trim().toLowerCase();
  const { symptoms, alertsOnly } = filters;
  if (!query && !symptoms.length && !alertsOnly) return logs;

  return logs.filter(entry => {
    if (symptoms.length && !symptoms.some(tag => entry.symptoms.includes(tag))) return false;
    if (query && !entry.notes?.toLowerCase().includes(query) &&
        !entry.symptoms.some(tag => tag.replaceAll("_", " ").includes(query) || labels?.[tag]?.toLowerCase().includes(query))) return false;
    // Historic readings should not age out of this filter like they do in the live banner.
    return !alertsOnly || evaluateTriage([entry], 24, Date.parse(entry.timestamp)).level !== "normal";
  });
}
