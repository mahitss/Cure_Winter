import { ArrowRight, CalendarDays, ClipboardCheck, NotebookText, Thermometer, UserRound } from "lucide-react";
import type { LogEntry } from "../../lib/schemas";
import type { TriageResult } from "../../lib/triage";
import Alert from "../ui/Alert";
import Records from "../ui/Records";
import { reading, type Care } from "../ui/care";
import Profile from "./Profile";

export default function Overview({ state, update, logs, recent, alert, openLog }: Care & {
  logs: LogEntry[]; recent: LogEntry[]; alert: TriageResult; openLog: () => void;
}) {
  const { profile, checklist } = state;
  const done = checklist.filter(item => item.checked).length;
  const latest = logs.find(entry => entry.temperature !== undefined);
  const stats = [
    [CalendarDays, "Cycle Day", profile.cycleDay ?? "—", "Current cycle"],
    [Thermometer, "Latest Temperature", reading(latest, profile.tempUnitPreference),
      latest ? new Date(latest.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "No reading"],
    [ClipboardCheck, "Safety Checklist", done + "/" + checklist.length, <progress key="done" aria-label="Checklist completion" value={done} max={checklist.length || 1}/>],
    [NotebookText, "Recent Logs", recent.length, "Last 24 hours"],
  ] as const;

  return <>
    <Alert result={alert}/>
    <section className="metrics" aria-label="Quick statistics">
      {stats.map(([Icon, title, value, detail]) => <div className="panel metric" key={title}>
        <span className="tile"><Icon size={22}/></span>
        <div><p>{title}</p><strong>{value}</strong><small>{detail}</small></div>
      </div>)}
    </section>
    <div className="columns">
      <section className="panel">
        <div className="panelHead">
          <h3><NotebookText/>Recent Entries</h3>
          <button className="link" onClick={openLog}>View all <ArrowRight/></button>
        </div>
        <Records logs={logs.slice(0, 4)} unit={profile.tempUnitPreference}/>
      </section>
      <section className="panel">
        <div className="panelHead"><h3><UserRound/>Care Profile</h3></div>
        <Profile state={state} update={update}/>
      </section>
    </div>
  </>;
}
