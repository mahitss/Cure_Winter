import type { LogEntry } from "./schemas";

export function csvCell(value: string) {
  // Quoting alone does not stop spreadsheet programs from evaluating formulas.
  const guarded = /^[\t\r\n]|^\s*[=+\-@]/.test(value) ? "'" + value : value;
  return '"' + guarded.replaceAll('"', '""') + '"';
}

export function logsCsv(logs: readonly LogEntry[]) {
  const rows = logs.map(log => [
    log.timestamp, log.temperature?.toString() ?? "", log.unit,
    log.symptoms.join("; "), log.cycleDay?.toString() ?? "", log.notes ?? "",
  ].map(csvCell).join(","));
  return ["Timestamp,Temperature,Unit,Symptoms,Cycle Day,Notes", ...rows].join("\r\n") + "\r\n";
}
