import { useUnit } from "../layout/DisplayUnit";
import ShiftStrip from "../ui/ShiftStrip";
import { lastCheck } from "../../lib/checkIn";
import { useLanguage } from "../layout/Language";
import Reminders from "../ui/Reminders";
import DemoStrip from "./DemoStrip";
import Weather from "./Weather";
import { ArrowRight, CalendarDays, ClipboardCheck, NotebookText, Thermometer, UserRound } from "lucide-react";
import type { LogEntry } from "../../lib/schemas";
import type { TriageResult } from "../../lib/triage";
import TriageWizard from "./TriageWizard";
import Alert from "../ui/Alert";
import Records from "../ui/Records";
import { reading, type Care } from "../ui/care";
import Profile from "./Profile";
import Backup from "./Backup";
import TemperatureChart from "../ui/TemperatureChart";
import NurseCard from "../ui/NurseCard";
import Handoff from "../ui/Handoff";
import { visitCountdown } from "../../lib/visit";
import QuickStart, { type GuideActions } from "./QuickStart";

export default function Overview({ state, update, logs, recent, alert, openLog, restore, now, guide }: Care & {
  guide?: GuideActions;
  now: number;
  restore: (record: Care["state"]) => boolean;
  logs: LogEntry[]; recent: LogEntry[]; alert: TriageResult; openLog: () => void;
}) {
  const displayUnit = useUnit();
  const { t, lang } = useLanguage();
  const { profile, checklist } = state;
  const visit = profile.nextVisitDate && visitCountdown(profile.nextVisitDate, new Date(now), lang);
  const done = checklist.filter(item => item.checked).length;
  const check = lastCheck(logs, now, lang);
  const stats = [
    [CalendarDays, t.cycle, profile.cycleDay ?? "—", t.current],
    [Thermometer, t.latest, reading(check?.entry, displayUnit),
      check ? <span className="checkAge" key="age">
        <time dateTime={check.entry.timestamp} title={new Date(check.entry.timestamp).toLocaleString(lang)}>
          {new Date(check.entry.timestamp).toLocaleTimeString(lang === "hi" ? "hi-IN" : "en-US", { hour: "numeric", minute: "2-digit" })}
        </time>
        <span className={check.reminder ? "elapsed reminder" : "elapsed"}>{check.text}</span>
      </span> : t.missing],
    [ClipboardCheck, t.safety, done + "/" + checklist.length, <progress key="done" aria-label={t.completion} value={done} max={checklist.length || 1}/>],
    [NotebookText, t.recent, recent.length, t.last],
  ] as const;

  return <>
    {state.seeded && <DemoStrip state={state} update={update}>
      {guide && <QuickStart actions={guide} openLog={openLog}/>}
    </DemoStrip>}
    <Alert bag result={alert}>
      <div className="alertActions">
        <TriageWizard state={state} recent={recent} now={now}/>
        <NurseCard now={now} state={state} recent={recent} alert={alert}/>
      </div>
    </Alert>
    <Handoff compact now={now} state={state} recent={recent} alert={alert}/>
    {visit && <div className="panel visit">
      <CalendarDays size={20}/><strong>{t.visit}</strong>
      <time dateTime={profile.nextVisitDate}>{visit}</time>
      <Reminders date={profile.nextVisitDate}/>
    </div>}
    <section className="metrics" aria-label={t.stats}>
      {stats.map(([Icon, title, value, detail]) => <div className="panel metric" key={title}>
        <p><Icon size={14}/>{title}</p>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>)}
    </section>
    <div className="columns">
      <div className="trendColumn">
      <div className="panel"><TemperatureChart logs={recent} unit={displayUnit}/></div>
      <ShiftStrip logs={recent} end={now}/>
      <section className="panel">
        <div className="panelHead">
          <h3><NotebookText/>{t.entries}</h3>
          <button className="link" onClick={openLog}>{t.viewAll} <ArrowRight/></button>
        </div>
        <Records logs={logs.slice(0, 4)} unit={displayUnit}/>
      </section>
      <Weather/>
      </div>
      <section className="panel">
        <div className="panelHead"><h3><UserRound/>{t.profile}</h3></div>
        <Profile key={profile.updatedAt} state={state} update={update} restore={restore} visit={visit}/>
        <Backup state={state} restore={restore}/>
      </section>
    </div>
  </>;
}
