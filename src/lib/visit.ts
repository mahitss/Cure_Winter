export function localDate(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")].join("-");
}

export function visitCountdown(visit: string, now: Date) {
  // Compare calendar dates, avoiding 23- and 25-hour days at DST transitions.
  const days = (Date.parse(visit) - Date.parse(localDate(now))) / 86_400_000;
  const date = new Date(visit).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
  if (days < 0) return date;
  return (days === 0 ? "Today" : days === 1 ? "In 1 day" : "In " + days + " days") + " · " + date;
}
