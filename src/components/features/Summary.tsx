import BlankLog from "./BlankLog";
import { useUnit } from "../layout/DisplayUnit";
import { useState } from "react";
import { ranges, summaryLogs, type SummaryRange } from "../../lib/checkIn";
import { checklistLabel } from "../../lib/i18n";
import { useLanguage } from "../layout/Language";
import WalletCard from "./WalletCard";
import ShareLink from "./ShareLink";
import type { FrostShieldState, LogEntry } from "../../lib/schemas";
import type { TriageResult } from "../../lib/triage";
import Alert from "../ui/Alert";
import Records from "../ui/Records";
import TemperatureChart from "../ui/TemperatureChart";
import Handoff from "../ui/Handoff";
import Questions from "./Questions";
import type { Care } from "../ui/care";

export default function Summary({ logs, now, state, recent, alert, date, update }: {
  logs: LogEntry[]; now: number;
  update?: Care["update"];
  state: FrostShieldState; recent: LogEntry[]; alert: TriageResult; date: string;
}) {
  const displayUnit = useUnit(state.profile.tempUnitPreference);
  const { t } = useLanguage();
  const [range, setRange] = useState<SummaryRange>("hours72");
  const scope = range === "hours72" ? t.last72 : range === "days7" ? t.last7 : t.allTime;
  const visible = summaryLogs(logs, range, now);
  const { profile } = state;
  const pending = state.checklist.filter(item => !item.checked);
  return <article className="panel sheet">
    {update && <BlankLog cycle={profile.cycleDay}/>}
    <div className="printTitle">FrostShield · {t["Clinic Summary"]} · {date}</div>
    <div className="summaryRange">
      <strong>{t.range}: {scope}</strong>
      <div className="language" role="group" aria-label={t.range}>
        {ranges.map(value => <button key={value} aria-pressed={range === value}
          onClick={() => setRange(value)}>{t[value]}</button>)}
      </div>
    </div>
    {state.seeded && <strong className="badge">{t.sample}</strong>}
    <h3>{t.profile}</h3>
    <div className="details">
      <span>{t.firstName}: {profile.patientFirstName || t.anonymous}</span>
      <span>{t.cycleDay}: {profile.cycleDay ?? "—"}</span>
      <span>{t.team}: {profile.oncologyTeamPhone || t.unset}</span>
      {profile.nextVisitDate && <span>{t.next}: {profile.nextVisitDate}</span>}
    </div>
    <h3>{t.alertHistory}</h3>
    <Alert bag={!!update} result={alert} unit={displayUnit}>
      <Handoff now={now} state={state} recent={recent} alert={alert}/>
    </Alert>
    <TemperatureChart key={range} scope={scope} logs={visible} unit={displayUnit}/>
    <h3>{t.historyTitle}</h3>
    {visible.length ? <Records logs={visible} unit={displayUnit}/> : <p>{t.scopeEmpty}</p>}
    <h3>{t.pendingItems}</h3>
    {pending.length ? <ul>{pending.map(item => <li key={item.id}>{checklistLabel(item, t)}</li>)}</ul> : <p>{t.nonePending}</p>}
    <Questions questions={state.questions} update={update}/>
    {update && <WalletCard state={state}/>}
    {update && <ShareLink key={state.updatedAt} state={state}/>}
  </article>;
}
