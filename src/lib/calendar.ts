import { localDate } from "./visit";

export function escapeCalendarText(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/\r\n?|\n/g, "\\n").replace(/[,;]/g, "\\$&");
}

// All emitted property values are ASCII. No patient fields or free text are embedded.
export function remindersCalendar(nextVisitDate?: string, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const start = localDate(tomorrow).replaceAll("-", "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FrostShield//Reminders//EN"];
  function event(id: string, title: string, date: string, repeat: boolean) {
    const summary = escapeCalendarText(title);
    lines.push("BEGIN:VEVENT", "UID:" + id + "@frostshield.local", "DTSTAMP:" + stamp,
      "DTSTART" + date, "SUMMARY:" + summary, "TRANSP:TRANSPARENT");
    if (repeat) lines.push("DURATION:PT5M", "RRULE:FREQ=DAILY;COUNT=14",
      "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", "DESCRIPTION:" + summary, "END:VALARM");
    lines.push("END:VEVENT");
  }
  // Floating wall times stay at 08:00 and 20:00 across daylight saving changes.
  for (const time of ["080000", "200000"]) {
    const at = start + "T" + time;
    event("check-" + at, "Temperature check", ":" + at, true);
  }
  if (nextVisitDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextVisitDate) ||
        new Date(nextVisitDate).toISOString().slice(0, 10) !== nextVisitDate) throw new RangeError("Invalid visit date");
    const day = nextVisitDate.replaceAll("-", "");
    event("visit-" + day, "Clinic appointment", ";VALUE=DATE:" + day, false);
  }
  return [...lines, "END:VCALENDAR", ""].join("\r\n");
}
