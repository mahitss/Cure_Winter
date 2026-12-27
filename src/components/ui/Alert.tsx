import type { ReactNode } from "react";
import { CircleAlert, Eye, Activity } from "lucide-react";
import type { TriageResult } from "../../lib/triage";
import { label } from "./care";

export default function Alert({ result, children }: { result: TriageResult; children?: ReactNode }) {
  const { level, reasons, headline, actionGuidance } = result;
  const Icon = { watch: Eye, urgent: CircleAlert, normal: Activity }[level];
  return <section className={"alert " + level}>
    <div aria-live={level === "urgent" ? "assertive" : "polite"} aria-atomic="true">
      <div className="alertTitle">
        <span><Icon size={18}/>{label(level)}</span>
        <strong>{level === "normal"
          ? "No configured alerts in the last 24h — keep monitoring symptoms and follow your oncology team's instructions."
          : headline}</strong>
      </div>
      {reasons.map(reason => <p key={reason}>{reason}</p>)}
      <p>{actionGuidance}</p>
    </div>
    {children}
  </section>;
}
