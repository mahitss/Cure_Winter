"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { openHandoff, type Snapshot } from "../../lib/handoffLink";
import { evaluateTriage } from "../../lib/triage";
import Alert from "../ui/Alert";
import Records from "../ui/Records";
import TemperatureChart from "../ui/TemperatureChart";
import Questions from "../features/Questions";
import Companion from "./Companion";

function subscribe(refresh: () => void) {
  window.addEventListener("hashchange", refresh);
  return () => window.removeEventListener("hashchange", refresh);
}

// Keep local record loading and daily rollover out of the snapshot lifecycle.
export default function Entry({ brand }: { brand: ReactNode }) {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => null);
  if (hash === null) return <header className="wrap toolbar">{brand}</header>;
  if (!hash) return <Companion brand={brand}/>;
  return <>
    <header className="wrap toolbar">{brand}</header>
    <main className="wrap"><Viewer key={hash} hash={hash}/></main>
  </>;
}

function Viewer({ hash }: { hash: string }) {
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
      <h3>Alerts · 24 hours before sharing</h3>
      <Alert result={evaluateTriage(data.logs, 24, Date.parse(data.at))}/>
      <TemperatureChart logs={data.logs} unit={data.unit}/>
      <h3>Recent symptoms and temperatures</h3>
      {data.logs.length ? <Records logs={data.logs} unit={data.unit}/> : <p>No entries shared.</p>}
      <Questions questions={data.questions}/>
    </>}
    <button className="link" onClick={() => { location.hash = ""; }}>Open my local FrostShield</button>
  </article>;
}
