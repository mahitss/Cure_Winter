import { careActions } from "./familyUpdate";
import { dictionary, type Language } from "./i18n";
import { quickCheck, trendDelta, type Band } from "./quickCheck";
import type { FrostShieldState, SymptomTag } from "./schemas";
import { evaluateTriage, toCelsius, toFahrenheit } from "./triage";

export type CheckAnswers = { band: Band; selected: SymptomTag[]; days: string };

export function callScript(state: FrostShieldState, now: number, lang: Language, check?: CheckAnswers) {
  const t = dictionary[lang], hi = lang === "hi";
  const { profile } = state;
  const logs = state.logs.filter(l => Date.parse(l.timestamp) <= now)
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  const recent = logs.filter(l => now - Date.parse(l.timestamp) <= 86400000);
  const { level } = check ? quickCheck(recent, check.band, check.selected, now) : evaluateTriage(recent, 24, now);
  const unit = profile.tempUnitPreference;
  const convert = unit === "F" ? toFahrenheit : toCelsius;
  const points = logs.flatMap(l => l.temperature === undefined ? [] :
    [{ value: convert(l.temperature, l.unit), time: new Date(l.timestamp) }]);
  const latest = points.at(-1), delta = trendDelta(points);
  const lines = state.seeded ? [t.sample] : [];
  lines.push(hi ? "नमस्ते, मुझे मरीज़ की देखभाल के बारे में आपकी सलाह चाहिए।" :
    "Hello, I’m calling about someone in my care.");
  if (profile.cycleDay != null) lines.push(hi ? "इलाज के इस चक्र का आज दिन " + profile.cycleDay + " है।" :
    "It’s day " + profile.cycleDay + " of the treatment cycle.");
  lines.push(hi ? "FrostShield का संकेत है " + t[level] + "।" : "FrostShield shows " + t[level] + ".");
  if (latest) {
    const time = latest.time.toLocaleString(hi ? "hi-IN" : "en-US", { dateStyle: "medium", timeStyle: "short" });
    const temp = latest.value.toFixed(1) + "°" + unit;
    lines.push(hi ? time + " पर आखिरी तापमान " + temp + " था।" :
      "The last temperature was " + temp + " on " + time + ".");
    if (delta !== null) lines.push((hi ? "पिछली रीडिंग से बदलाव: " : "Change from previous reading: ") +
      (delta > 0 ? "+" : "") + delta.toFixed(1) + "°" + unit);
  } else lines.push(t.latest + ": " + t.notRecorded);
  const tags = [...new Set(recent.flatMap(l => l.symptoms))];
  lines.push(t.symptoms + " (" + t.last + "): " + (tags.map(tag => t[tag]).join(", ") || t.notRecorded));
  // Only standalone chip labels may cross the clipboard boundary. Never copy arbitrary notes.
  const labels = new Set(recent.flatMap(l => (l.notes ?? "").split("\n").map(line => line.trim())));
  const actions = careActions.filter(key => labels.has(dictionary.en[key]) || labels.has(dictionary.hi[key]));
  if (actions.length) lines.push((hi ? "दर्ज देखभाल (24 घंटे): " : "Care recorded (24h): ") +
    actions.map(key => t[key]).join(", "));
  if (check) {
    const ranges = { latest: t.latest, below: "<99.5°F", watch: "99.5–100.3°F", urgent: "≥100.4°F",
      none: hi ? "थर्मामीटर नहीं है" : "No thermometer" };
    lines.push((hi ? "त्वरित जाँच में चुना (सहेजा नहीं): " : "Quick check selections (unsaved): ") +
      [ranges[check.band], ...check.selected.map(tag => t[tag])].join(", "));
    lines.push((hi ? "पिछली कीमोथेरेपी के बाद दिन: " : "Days since last chemotherapy: ") +
      (check.days || (hi ? "पता नहीं" : "Unsure")));
  }
  lines.push(hi ? "कृपया बताइए कि अब हमें क्या करना चाहिए?" : "Could you tell us what to do next?");
  const phone = profile.oncologyTeamPhone;
  if (phone && /^\+?\d+$/.test(phone.replace(/[\s().-]/g, ""))) lines.push(t.phone + ": " + phone);
  return [...lines, t.disclaimer].join("\n");
}
