import type { TemperatureUnit } from "../../lib/schemas";
import { useUnit } from "../layout/DisplayUnit";
import { displayTemperatures } from "../../lib/units";
import ErGoBag from "../features/ErGoBag";
import { useLanguage } from "../layout/Language";
import type { ReactNode } from "react";
import { CircleAlert, Eye, Activity } from "lucide-react";
import type { TriageResult } from "../../lib/triage";
import { hindiReason } from "../../lib/i18n";

export default function Alert({ result, action, children, bag, unit }: { unit?: TemperatureUnit; result: TriageResult; bag?: boolean; action?: ReactNode; children?: ReactNode }) {
  const displayUnit = useUnit(unit);
  const { t, lang } = useLanguage();
  const { level, reasons, headline, actionGuidance } = result;
  const Icon = { watch: Eye, urgent: CircleAlert, normal: Activity }[level];
  return <section className={"alert " + level}>
    <div className="alertContent"><div aria-live={level === "urgent" ? "assertive" : "polite"} aria-atomic="true">
      <div className="alertTitle">
        <span><Icon size={18}/>{t[level]}</span>
        <strong>{level === "normal" || lang === "hi" ? t[`${level}Title`] : headline}</strong>
      </div>
      {reasons.map(reason => <p key={reason}>{displayTemperatures(lang === "hi" ? hindiReason(reason) : reason, displayUnit)}</p>)}
      <p>{lang === "en" ? actionGuidance : t[`${level}Action`]}</p>
    </div>
    {action}
    {bag && level === "urgent" && <ErGoBag/>}</div>
    {children}
  </section>;
}
