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
  const { profile } = state;
  const pending = state.checklist.filter(item => !item.checked);
  return <article className="panel sheet">
    <div className="printTitle">FrostShield · Clinic Summary · {date}</div>
    {state.seeded && <strong className="badge">Demo Data · Sample record only</strong>}
    <h3>Care Profile</h3>
    <div className="details">
      <span>First name: {profile.patientFirstName || "Anonymous"}</span>
      <span>Cycle day: {profile.cycleDay ?? "—"}</span>
      <span>Oncology team: {profile.oncologyTeamPhone || "Not set"}</span>
      {profile.nextVisitDate && <span>Next visit: {profile.nextVisitDate}</span>}
    </div>
    <h3>Alerts · Last 24 hours</h3>
    <Alert result={alert}>
      <Handoff state={state} recent={recent} alert={alert}/>
    </Alert>
    <TemperatureChart logs={recent} unit={profile.tempUnitPreference}/>
    <h3>Temperatures &amp; symptoms · Last 24 hours</h3>
    {recent.length ? <Records logs={recent} unit={profile.tempUnitPreference}/> : <p>No entries in the last 24 hours.</p>}
    <h3>Incomplete winter safety items</h3>
    {pending.length ? <ul>{pending.map(item => <li key={item.id}>{item.label}</li>)}</ul> : <p>None outstanding.</p>}
    <Questions questions={state.questions} update={update}/>
    {update && <ShareLink key={state.updatedAt} state={state}/>}
  </article>;
}
