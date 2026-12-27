import { checklistLabel } from "../../lib/i18n";
import { useLanguage } from "../layout/Language";
import ShareLink from "./ShareLink";
import type { FrostShieldState, LogEntry } from "../../lib/schemas";
import type { TriageResult } from "../../lib/triage";
import Alert from "../ui/Alert";
import Records from "../ui/Records";
import TemperatureChart from "../ui/TemperatureChart";
import Handoff from "../ui/Handoff";
import Questions from "./Questions";
import type { Care } from "../ui/care";

export default function Summary({ state, recent, alert, date, update }: {
  update?: Care["update"];
  state: FrostShieldState; recent: LogEntry[]; alert: TriageResult; date: string;
}) {
  const { t } = useLanguage();
  const { profile } = state;
  const pending = state.checklist.filter(item => !item.checked);
  return <article className="panel sheet">
    <div className="printTitle">FrostShield · {t["Clinic Summary"]} · {date}</div>
    {state.seeded && <strong className="badge">{t.sample}</strong>}
    <h3>{t.profile}</h3>
    <div className="details">
      <span>{t.firstName}: {profile.patientFirstName || t.anonymous}</span>
      <span>{t.cycleDay}: {profile.cycleDay ?? "—"}</span>
      <span>{t.team}: {profile.oncologyTeamPhone || t.unset}</span>
      {profile.nextVisitDate && <span>{t.next}: {profile.nextVisitDate}</span>}
    </div>
    <h3>{t.alertHistory}</h3>
    <Alert result={alert}>
      <Handoff state={state} recent={recent} alert={alert}/>
    </Alert>
    <TemperatureChart logs={recent} unit={profile.tempUnitPreference}/>
    <h3>{t.symptomHistory}</h3>
    {recent.length ? <Records logs={recent} unit={profile.tempUnitPreference}/> : <p>{t.noneRecent}</p>}
    <h3>{t.pendingItems}</h3>
    {pending.length ? <ul>{pending.map(item => <li key={item.id}>{checklistLabel(item, t)}</li>)}</ul> : <p>{t.nonePending}</p>}
    <Questions questions={state.questions} update={update}/>
    {update && <ShareLink key={state.updatedAt} state={state}/>}
  </article>;
}
