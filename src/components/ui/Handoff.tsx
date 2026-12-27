import NurseCard from "./NurseCard";
import { useLanguage } from "../layout/Language";
import { Copy, Phone } from "lucide-react";
import { useState } from "react";
import type { FrostShieldState, LogEntry } from "../../lib/schemas";
import type { TriageResult } from "../../lib/triage";
import { label, reading } from "./care";

type Props = { state: FrostShieldState; recent: LogEntry[]; alert: TriageResult };

export function clinicNote({ state, recent, alert }: Props) {
  const latest = state.logs.filter(entry => entry.temperature !== undefined)
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))[0];
  const symptoms = Array.from(new Set(recent.flatMap(entry => entry.symptoms)), label);
  return [
    state.seeded ? "FrostShield — Demo Data (sample only)" : "FrostShield — Caregiver update",
    "Cycle day: " + (state.profile.cycleDay ?? "Not recorded"),
    "24-hour alert: " + label(alert.level) + " — " + alert.headline,
    "Latest temperature: " + (latest
      ? reading(latest, state.profile.tempUnitPreference) + " at " + latest.timestamp
      : "Not recorded"),
    "Reported symptoms (24h): " + (symptoms.join(", ") || "None recorded"),
    alert.disclaimer,
  ].join("\n");
}

export default function Handoff(props: Props) {
  const note = clinicNote(props);
  const [result, setResult] = useState<{ text: string; copied: boolean }>();
  const { t } = useLanguage();
  const phone = props.state.profile.oncologyTeamPhone?.replace(/[\s().-]/g, "");
  async function copy() {
    try {
      await navigator.clipboard.writeText(note);
      setResult({ text: note, copied: true });
    } catch {
      setResult({ text: note, copied: false });
    }
  }
  return <div className="handoff">
    <button className="outline" onClick={copy}><Copy/>{t.copy}</button>
    <NurseCard {...props}/>
    {phone && /^\+?\d+$/.test(phone) &&
      <a href={"tel:" + phone}><Phone size={17}/>{t.call}</a>}
    <span role="status">{result?.text === note && result.copied && t.copied}</span>
    {result?.text === note && !result.copied && <label>
      Clipboard unavailable. Select and copy the note below.
      <textarea readOnly rows={7} value={note} onFocus={event => event.target.select()}/>
    </label>}
  </div>;
}
