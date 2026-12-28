"use client";
import { useUnit } from "../layout/DisplayUnit";

import { useEffect, useRef, useState } from "react";
import type { FrostShieldState, LogEntry, SymptomTag } from "../../lib/schemas";
import { quickCheck, type Band } from "../../lib/quickCheck";
import { useLanguage } from "../layout/Language";
import ErGoBag from "./ErGoBag";
import { rangesFor } from "../../lib/units";
import CallScript from "../ui/CallScript";
import Alert from "../ui/Alert";
import { reading } from "../ui/care";

type Props = { state: FrostShieldState; recent: LogEntry[]; now: number };
const tags = ["chills", "shortness_of_breath", "confusion", "bleeding", "cough", "mouth_sores"] as const;

export default function TriageWizard(props: Props) {
  const { lang } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const title = lang === "hi" ? "कब फ़ोन करें?" : "When to call?";
  return <>
    <button className="outline checkStart" aria-haspopup="dialog" onClick={() => {
      setOpen(true);
      dialog.current?.showModal();
    }}>{lang === "hi" ? "दुविधा है? अभी जाँचें" : "Not sure? Run quick check"}</button>
    <dialog className="quickCheck" ref={dialog} aria-label={title} onClose={() => setOpen(false)}>
      {open && <Steps {...props} title={title} close={() => dialog.current?.close()}/>}
    </dialog>
  </>;
}

function Steps({ state, recent, now, title, close }: Props & { title: string; close: () => void }) {
  const displayUnit = useUnit();
  const { lang, t } = useLanguage();
  const hi = lang === "hi";
  const [step, setStep] = useState(0);
  const [band, setBand] = useState<Band>("none");
  const [selected, setSelected] = useState<SymptomTag[]>([]);
  const [days, setDays] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [step]);
  const { profile } = state;
  const phone = profile.oncologyTeamPhone?.replace(/[\s().-]/g, "");
  const latest = state.logs.filter(l => l.temperature !== undefined && Date.parse(l.timestamp) <= now)
    .sort((a,b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))[0];
  const last = latest ? reading(latest, displayUnit) + " · " +
    new Date(latest.timestamp).toLocaleString(hi ? "hi-IN" : "en-US") : t.missing;
  const { below, watch, urgent } = rangesFor(displayUnit);
  const labels = {
    latest: t.latest + " · " + last, below, watch, urgent,
    none: hi ? "थर्मामीटर नहीं है" : "No thermometer",
  };
  const result = quickCheck(recent, band, selected, now);
  const symptoms = [...new Set([...selected, ...recent.flatMap(l => l.symptoms)])];
  const timing = hi ? "पिछली कीमोथेरेपी के बाद कितने दिन हुए?" : "Days since last chemotherapy";
  const unsure = hi ? "पता नहीं" : "Unsure";
  const titles = [hi ? "तापमान" : "Temperature", t.symptoms, timing, hi ? "फ़ोन के लिए जानकारी" : "Have ready when calling"];
  return <div className="checkSteps">
    <div className="panelHead"><strong>{title} {step < 3 && (step + 1) + "/3"}</strong>
      <button className="outline" onClick={close}>{t.closeCard}</button></div>
    <small>{state.seeded && t.sample + " · "}{hi ? "पिछले 24 घंटे भी शामिल हैं। जवाब सहेजे नहीं जाते।" : "Includes the last 24 hours. Answers are not saved."}</small>
    {(step === 3 || result.level === "urgent") && <>
      <Alert result={result}/>
      {phone && /^\+?\d+$/.test(phone) && <a href={"tel:" + phone}>{t.call} · {phone}</a>}
    </>}
    <h3 ref={heading} tabIndex={-1}>{titles[step]}</h3>
    {step === 0 && (Object.keys(labels) as Band[]).map(key =>
      key === "latest" && !recent.some(l => l.id === latest?.id) ? null :
      <button className="outline" key={key} onClick={() => { setBand(key); setStep(1); }}>{labels[key]}</button>)}
    {step === 1 && <>
      {tags.map(tag => <button className="outline" key={tag} aria-pressed={selected.includes(tag)}
        onClick={() => setSelected(selected.includes(tag) ? selected.filter(s => s !== tag) : [...selected, tag])}>{t[tag]}</button>)}
      <button className="primary" onClick={() => setStep(2)}>{hi ? "आगे" : "Continue"}</button>
    </>}
    {step === 2 && <>
      <input aria-label={timing} inputMode="numeric" value={days}
        onChange={e => { if (/^\d{0,4}$/.test(e.target.value)) setDays(e.target.value); }}/>
      <button className="primary" disabled={!days} onClick={() => setStep(3)}>{hi ? "नतीजा देखें" : "Show action card"}</button>
      <button className="outline" onClick={() => { setDays(""); setStep(3); }}>{unsure}</button>
    </>}
    {step === 3 && <ul>
      <li>{t.latest} · {last}</li>
      {band !== "latest" && <li>{titles[0]} · {labels[band]}</li>}
      <li>{t.cycle} · {profile.cycleDay ?? t.unset}</li>
      <li>{timing} · {days || unsure}</li>
      <li>{t.symptoms} · {symptoms.map(tag => t[tag]).join(", ") || t.notRecorded}</li>
    </ul>}
    {step === 3 && <CallScript state={state} now={now} check={{ band, selected, days }}/>}
    {step === 3 && <ErGoBag/>}
    {step > 0 && <button onClick={() => setStep(step - 1)}>{hi ? "पीछे" : "Back"}</button>}
    <small>{t.disclaimer}</small>
  </div>;
}
