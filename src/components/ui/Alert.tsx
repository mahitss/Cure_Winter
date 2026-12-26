import { CircleAlert, Eye, Activity } from "lucide-react";
import type { TriageResult } from "../../lib/triage";
import { label } from "./care";

export default function Alert({ result }: { result: TriageResult }) {
  const { level, reasons, headline, actionGuidance } = result;
  const Icon = { watch: Eye, urgent: CircleAlert, normal: Activity }[level];
  return <section className={"alert " + level} aria-live={level === "urgent" ? "assertive" : "polite"} aria-atomic="true">
    <div className="alertTitle">
      <span><Icon size={18}/>{label(level)}</span>
      <strong>{level === "normal"
        ? "No configured alerts in the last 24h — keep monitoring symptoms and follow your oncology team's instructions."
        : headline}</strong>
    </div>
    {reasons.map(reason => <p key={reason}>{reason}</p>)}
    <p>{actionGuidance}</p>
    <svg aria-hidden="true" className="winter" viewBox="0 0 320 140">
      <defs>
        <path id="pine" d="M0 0L-9 22H-5L-15 39H-9L-21 59H-13L-27 80H-3V90H3V80H27L13 59H21L9 39H15L5 22H9Z"/>
      </defs>
      <g fill="currentColor">
        <circle cx="210" cy="54" r="32" opacity=".21"/>
        <path d="M0 140L80 107L161 39L199 78L267 21L320 70V140" opacity=".13"/>
        <path d="M70 140L145 94L175 106L263 51L320 82V140" opacity=".17"/>
        <path d="M5 140Q80 95 177 113T320 82V140" opacity=".22"/>
        <g opacity=".35">
          <use href="#pine" transform="translate(111 74) scale(.55)"/>
          <use href="#pine" transform="translate(234 45) scale(.9)"/>
          <use href="#pine" transform="translate(305 56) scale(.7)"/>
        </g>
        <g opacity=".6">
          <use href="#pine" transform="translate(140 55) scale(.85)"/>
          <use href="#pine" transform="translate(172 85) scale(.5)"/>
          <use href="#pine" transform="translate(272 12) scale(1.32)"/>
          <use href="#pine" transform="translate(211 81) scale(.73)"/>
        </g>
      </g>
      <path d="M20 140Q95 107 155 123T320 111V140Z" fill="white" opacity=".9"/>
      <path d="M95 43v16m-7-12 14 8m0-8-14 8M136 18v10m-4-8 8 6m0-6-8 6M65 81v8m-4-4h8" stroke="currentColor" opacity=".65" strokeWidth="2"/>
    </svg>
  </section>;
}
