import { useUnit } from "../layout/DisplayUnit";
import ShiftStrip from "../ui/ShiftStrip";
import { useLanguage } from "../layout/Language";
import { useEffect, useState } from "react";
import { openHandoff, type Snapshot } from "../../lib/handoffLink";
import { evaluateTriage } from "../../lib/triage";
import Alert from "../ui/Alert";
import Records from "../ui/Records";
import TemperatureChart from "../ui/TemperatureChart";
import Questions from "./Questions";

export default function Viewer({ hash, preview = false }: { hash: string; preview?: boolean }) {
  const displayUnit = useUnit();
  const { t } = useLanguage();
  const [data, setData] = useState<Snapshot | null>();
  useEffect(() => {
    let active = true;
    openHandoff(hash).then(result => {
      if (active) setData(result);
    }).catch(() => { if (active) setData(null); });
    return () => { active = false; };
  }, [hash]);
  return <article className="panel sheet">
    <h2>{t.viewer}</h2>
    {data === undefined && <p role="status">{t.opening}</p>}
    {data === null && <p role="alert" className="warning">
      {t.broken}
    </p>}
    {data && <>
      {data.demo && <strong className="badge">{t.sample}</strong>}
      <p>{t.snapshot} {new Date(data.at).toLocaleString()}. {t.staticNote}</p>
      {data.name && <p>{t.firstName}: {data.name}</p>}
      {data.phone && <p>{t.team}: {data.phone}</p>}
      {data.shiftNote && <section className="shiftNote"><h3>{t.shiftTitle}</h3><p>{data.shiftNote}</p></section>}
      <h3>{t.beforeShare}</h3>
      <Alert result={evaluateTriage(data.logs, 24, Date.parse(data.at))}/>
      <TemperatureChart logs={data.logs} unit={displayUnit}/>
      <ShiftStrip logs={data.logs} end={Date.parse(data.at)}/>
      <h3>{t.sharedSymptoms}</h3>
      {data.logs.length ? <Records logs={data.logs} unit={displayUnit}/> : <p>{t.emptyShare}</p>}
      <Questions questions={data.questions}/>
    </>}
    {!preview && <button className="link" onClick={() => { location.hash = ""; }}>{t.openLocal}</button>}
  </article>;
}
