import { useUnit } from "../layout/DisplayUnit";
import { familyUpdate } from "../../lib/familyUpdate";
import NurseCard from "./NurseCard";
import { useLanguage } from "../layout/Language";
import { Copy, MessageSquare, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import type { FrostShieldState, LogEntry } from "../../lib/schemas";
import type { TriageResult } from "../../lib/triage";
import { label, reading } from "./care";

type Props = { state: FrostShieldState; recent: LogEntry[]; alert: TriageResult };

export function clinicNote({ state, recent, alert }: Props, unit = state.profile.tempUnitPreference) {
  const latest = state.logs.filter(entry => entry.temperature !== undefined)
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))[0];
  const symptoms = Array.from(new Set(recent.flatMap(entry => entry.symptoms)), label);
  return [
    state.seeded ? "FrostShield — Demo Data (sample only)" : "FrostShield — Caregiver update",
    "Cycle day: " + (state.profile.cycleDay ?? "Not recorded"),
    "24-hour alert: " + label(alert.level) + " — " + alert.headline,
    "Latest temperature: " + (latest
      ? reading(latest, unit) + " at " + latest.timestamp
      : "Not recorded"),
    "Reported symptoms (24h): " + (symptoms.join(", ") || "None recorded"),
    alert.disclaimer,
  ].join("\n");
}

export default function Handoff({ compact, ...props }: Props & { now: number; compact?: boolean }) {
  const [result, setResult] = useState<{ text: string; copied: boolean; unit: string; revision: string; lang: string }>();
  const displayUnit = useUnit();
  const { t, lang } = useLanguage();
  const current = result?.unit === displayUnit && result.revision === props.state.updatedAt && result.lang === lang ? result : undefined;
  const phone = props.state.profile.oncologyTeamPhone?.replace(/[\s().-]/g, "");
  useEffect(() => {
    if (!result?.copied) return;
    const timer = setTimeout(() => setResult(undefined), 3000);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy(text: string) {
    setResult(undefined);
    const snapshot = { text, unit: displayUnit, revision: props.state.updatedAt, lang };
    try {
      await navigator.clipboard.writeText(text);
      setResult({ ...snapshot, copied: true });
    } catch {
      setResult({ ...snapshot, copied: false });
    }
  }
  const buttonStyle = compact ? "link" : "outline";
  return <div className={compact ? "handoff copyBar" : "handoff"}>
    <button className={buttonStyle} onClick={() => copy(clinicNote(props, displayUnit))}><Copy/>{t.copy}</button>
    <button className={buttonStyle} title={t.familyHint}
      onClick={() => copy(familyUpdate(props.state, Date.now(), lang, displayUnit))}>
      <MessageSquare/>{t.copyFamily}
    </button>
    {!compact && <NurseCard {...props}/>}
    {phone && /^\+?\d+$/.test(phone) &&
      <a href={"tel:" + phone}><Phone size={17}/>{t.call}</a>}
    <span role="status">{current?.copied && t.copied}</span>
    {current && !current.copied && <label>
      {t.clipboardFallback}
      <textarea readOnly rows={7} value={current.text} onFocus={event => event.target.select()}/>
    </label>}
  </div>;
}
