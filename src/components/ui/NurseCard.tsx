import { useUnit } from "../layout/DisplayUnit";
import CallScript from "./CallScript";
import { useRef, useState } from "react";
import { IdCard, X } from "lucide-react";
import type { FrostShieldState, LogEntry } from "../../lib/schemas";
import type { TriageResult } from "../../lib/triage";
import { useLanguage } from "../layout/Language";
import WalletCard from "../features/WalletCard";
import Alert from "./Alert";
import { reading } from "./care";

export default function NurseCard({ state, recent, alert, now }: {
  now: number; state: FrostShieldState; recent: LogEntry[]; alert: TriageResult;
}) {
  const displayUnit = useUnit();
  const { t, lang } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const { profile, questions } = state;
  const phone = profile.oncologyTeamPhone?.replace(/[\s().-]/g, "");
  const latest = state.logs.reduce<LogEntry | undefined>((last, entry) =>
    entry.temperature !== undefined && (!last || Date.parse(entry.timestamp) > Date.parse(last.timestamp))
      ? entry : last, undefined);
  const symptoms = [...new Set(recent.flatMap(entry => entry.symptoms))];

  return <>
    <button className="outline" aria-haspopup="dialog" onClick={() => {
      setOpen(true);
      dialog.current?.showModal();
    }}><IdCard/>{t.nurse}</button>
    <dialog ref={dialog} className="nurse" aria-label={t.nurseTitle} onClose={() => setOpen(false)}
      onKeyDown={event => {
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button, a[href], summary, input, textarea"))
          .filter(el => el.getClientRects().length && !el.matches(":disabled"));
        const first = controls[0], last = controls[controls.length - 1];
        if (document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}>
      <div className="nurseHead">
        <h2>{t.nurseTitle}</h2>
        <button onClick={() => dialog.current?.close()}><X/>{t.closeCard}</button>
      </div>
      {open && <div className="nurseBody">
        {state.seeded && <strong>{t.sample}</strong>}
        <Alert result={alert}/>
        <CallScript state={state} now={now}/>
        <WalletCard state={state}/>
        <dl>
          <dt>{t.cycle}</dt><dd>{profile.cycleDay ?? t.unset}</dd>
          <dt>{t.latest}</dt><dd>{latest ? <>
            <strong>{reading(latest, displayUnit)}</strong>
            <time dateTime={latest.timestamp}>{new Date(latest.timestamp).toLocaleString(
              lang === "hi" ? "hi-IN" : "en-US", { dateStyle: "medium", timeStyle: "short" }
            )}</time>
          </> : t.missing}</dd>
          <dt>{t.symptoms} · {t.last}</dt>
          <dd>{symptoms.map(tag => t[tag]).join(", ") || t.notRecorded}</dd>
          <dt>{t.phone}</dt>
          <dd>{phone && /^\+?\d+$/.test(phone)
            ? <a href={"tel:" + phone}>{profile.oncologyTeamPhone}</a> : t.unset}</dd>
        </dl>
        {!!questions?.length && <section>
          <h3>{t.questions}</h3>
          <ol>{questions.slice(0, 3).map((q, i) => <li key={i}>{q}</li>)}</ol>
        </section>}
        <p>{t.disclaimer}</p>
      </div>}
    </dialog>
  </>;
}
