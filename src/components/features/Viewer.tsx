import { useEffect, useState } from "react";
import { openHandoff, type Snapshot } from "../../lib/handoffLink";
import { evaluateTriage } from "../../lib/triage";
import Alert from "../ui/Alert";
import Records from "../ui/Records";
import TemperatureChart from "../ui/TemperatureChart";
import Questions from "./Questions";

export default function Viewer({ hash, preview = false }: { hash: string; preview?: boolean }) {
  const [data, setData] = useState<Snapshot | null>();
  useEffect(() => {
    let active = true;
    openHandoff(hash).then(result => {
      if (active) setData(result);
    }).catch(() => { if (active) setData(null); });
    return () => { active = false; };
  }, [hash]);
  return <article className="panel sheet">
    <h2>Read-only caregiver handoff</h2>
    {data === undefined && <p role="status">Opening encrypted snapshot…</p>}
    {data === null && <p role="alert" className="warning">
      Cannot open this link. It may be incomplete, altered, too large or unsupported in this browser.
    </p>}
    {data && <>
      {data.demo && <strong className="badge">Demo Data · Sample record only</strong>}
      <p>Snapshot from {new Date(data.at).toLocaleString()}. This is not a live record.</p>
      {data.name && <p>First name: {data.name}</p>}
      {data.phone && <p>Oncology team: {data.phone}</p>}
      {data.shiftNote && <section className="shiftNote"><h3>Shift handover</h3><p>{data.shiftNote}</p></section>}
      <h3>Alerts · 24 hours before sharing</h3>
      <Alert result={evaluateTriage(data.logs, 24, Date.parse(data.at))}/>
      <TemperatureChart logs={data.logs} unit={data.unit}/>
      <h3>Recent symptoms and temperatures</h3>
      {data.logs.length ? <Records logs={data.logs} unit={data.unit}/> : <p>No entries shared.</p>}
      <Questions questions={data.questions}/>
    </>}
    {!preview && <button className="link" onClick={() => { location.hash = ""; }}>Open my local FrostShield</button>}
  </article>;
}
