import { useLanguage } from "../layout/Language";
import Reminders from "../ui/Reminders";
import DemoStrip from "./DemoStrip";
import Weather from "./Weather";
import { ArrowRight, CalendarDays, ClipboardCheck, NotebookText, Thermometer, UserRound } from "lucide-react";
import type { LogEntry } from "../../lib/schemas";
import type { TriageResult } from "../../lib/triage";
import Alert from "../ui/Alert";
import Records from "../ui/Records";
import { reading, type Care } from "../ui/care";
import Profile from "./Profile";
import Backup from "./Backup";
import TemperatureChart from "../ui/TemperatureChart";
import Handoff from "../ui/Handoff";
import { visitCountdown } from "../../lib/visit";
import QuickStart, { type GuideActions } from "./QuickStart";

export default function Overview({ state, update, logs, recent, alert, openLog, restore, now, guide }: Care & {
  guide?: GuideActions;
  now: number;
  restore: (record: Care["state"]) => boolean;
  logs: LogEntry[]; recent: LogEntry[]; alert: TriageResult; openLog: () => void;
}) {
  const { t } = useLanguage();
  const { profile, checklist } = state;
  const visit = profile.nextVisitDate && visitCountdown(profile.nextVisitDate, new Date(now));
  const done = checklist.filter(item => item.checked).length;
  const latest = logs.find(entry => entry.temperature !== undefined);
  const stats = [
    [CalendarDays, t.cycle, profile.cycleDay ?? "—", t.current],
    [Thermometer, t.latest, reading(latest, profile.tempUnitPreference),
      latest ? new Date(latest.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : t.missing],
    [ClipboardCheck, t.safety, done + "/" + checklist.length, <progress key="done" aria-label="Checklist completion" value={done} max={checklist.length || 1}/>],
    [NotebookText, t.recent, recent.length, t.last],
  ] as const;

  return <>
    {state.seeded && <DemoStrip state={state} update={update}/>}
    {guide && <QuickStart actions={guide} openLog={openLog}/>}
    <Alert result={alert}>
      <Handoff state={state} recent={recent} alert={alert}/>
    </Alert>
    {visit && <div className="panel visit">
      <CalendarDays size={20}/><strong>{t.visit}</strong>
      <time dateTime={profile.nextVisitDate}>{visit}</time>
      <Reminders date={profile.nextVisitDate}/>
    </div>}
    <section className="metrics" aria-label="Quick statistics">
      {stats.map(([Icon, title, value, detail]) => <div className="panel metric" key={title}>
        <p><Icon size={14}/>{title}</p>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>)}
    </section>
    <div className="columns">
      <div className="trendColumn">
      <div className="panel"><TemperatureChart logs={recent} unit={profile.tempUnitPreference}/></div>
      <section className="panel">
        <div className="panelHead">
          <h3><NotebookText/>{t.entries}</h3>
          <button className="link" onClick={openLog}>{t.viewAll} <ArrowRight/></button>
        </div>
        <Records logs={logs.slice(0, 4)} unit={profile.tempUnitPreference}/>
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
