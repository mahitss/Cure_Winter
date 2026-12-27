import type { Language } from "./i18n";
import type { LogEntry } from "./schemas";

const hour = 3_600_000;
export const ranges = ["hours72", "days7", "all"] as const;
export type SummaryRange = typeof ranges[number];

export function summaryLogs(logs: readonly LogEntry[], range: SummaryRange, now: number) {
  const duration = range === "all" ? Infinity : (range === "days7" ? 168 : 72) * hour;
  return logs.filter(entry => {
    const age = now - Date.parse(entry.timestamp);
    return age >= 0 && age <= duration;
  });
}

// Companion supplies newest-first logs. Notes alone do not restart the timer.
export function lastCheck(logs: readonly LogEntry[], now: number, lang: Language) {
  const entry = logs.find(log => log.temperature !== undefined && Date.parse(log.timestamp) <= now);
  if (!entry) return undefined;

  const age = now - Date.parse(entry.timestamp);
  const minutes = Math.floor(age / 60_000);
  const hours = Math.floor(age / hour);
  const days = Math.floor(hours / 24);
  const labels = lang === "hi"
    ? ["अभी", " मिनट पहले", hours === 1 ? " घंटा पहले" : " घंटे पहले", " दिन पहले"]
    : ["Just now", " min ago", "h ago", "d ago"];
  let text = labels[0];
  if (days) text = days + labels[3];
  else if (hours) text = hours + labels[2];
  else if (minutes) text = minutes + labels[1];
  return { entry, text, reminder: age > 8 * hour };
}
