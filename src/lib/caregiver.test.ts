import { expect, it } from "vitest";
import { dictionary } from "./i18n";
import { escapeCalendarText, remindersCalendar } from "./calendar";
import { simulateAlert } from "./simulation";

it("keeps both dictionaries complete with matching keys", () => {
  expect(Object.keys(dictionary.hi).sort()).toEqual(Object.keys(dictionary.en).sort());
  for (const text of Object.values(dictionary.hi)) expect(text.trim()).not.toBe("");
});

it("escapes calendar text and prevents visit field injection", () => {
  expect(escapeCalendarText("a,b;c\\d\r\nx")).toBe("a\\,b\\;c\\\\d\\nx");
  expect(() => remindersCalendar("2027-01-02\r\nEND:VEVENT")).toThrow();
  expect(() => remindersCalendar("2027-02-29")).toThrow();
});

it("exports two 14-day local series and a date-only appointment", () => {
  const now = new Date(2026, 11, 31, 21, 30);
  const file = remindersCalendar("2027-01-05", now);
  expect(file.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
  expect(file.endsWith("END:VCALENDAR\r\n")).toBe(true);
  expect(file.split("\r\n").every(line => line.length <= 75 && !/[\r\n]/.test(line))).toBe(true);
  expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(3);
  expect(file.match(/END:VEVENT/g)).toHaveLength(3);
  expect(new Set(file.match(/^UID:.+/gm)).size).toBe(3);
  expect(file.match(/DTSTAMP:\d{8}T\d{6}Z/g)).toHaveLength(3);
  expect(file).toContain("DTSTART:20270101T080000\r\n");
  expect(file).toContain("DTSTART:20270101T200000\r\n");
  expect(file.match(/RRULE:FREQ=DAILY;COUNT=14/g)).toHaveLength(2);
  expect(file.match(/TRIGGER:PT0S/g)).toHaveLength(2);
  expect(file).toContain("DTSTART;VALUE=DATE:20270105\r\n");
  expect(remindersCalendar(undefined, now).match(/BEGIN:VEVENT/g)).toHaveLength(2);
});

it("uses immutable samples and existing temperature and symptom rules", () => {
  const tags = Object.freeze(["chills", "cough"] as const);
  expect(simulateAlert(98, []).verdict.level).toBe("normal");
  expect(simulateAlert(98, tags).verdict.level).toBe("watch");
  expect(simulateAlert(99.5, []).verdict.level).toBe("watch");
  expect(simulateAlert(100.4, []).verdict.level).toBe("urgent");
  expect(simulateAlert(97, ["shortness_of_breath"]).verdict.level).toBe("urgent");
  expect(simulateAlert(101.5, tags, true).insights[0].id).toBe("sustained");
  expect(tags).toEqual(["chills", "cough"]);
  expect(simulateAlert(98, tags)).toEqual(simulateAlert(98, tags));
});
