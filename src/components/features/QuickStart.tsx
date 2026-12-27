import { useLanguage } from "../layout/Language";
import { ArrowRight, X } from "lucide-react";

export type GuideActions = {
  dismiss: () => void;
  checklist: () => void;
  summary: () => void;
};

export default function QuickStart({ actions, openLog }: { actions: GuideActions; openLog: () => void }) {
  const { t } = useLanguage();
  const steps = [
    [t.review, t.Log, openLog],
    [t.before, t.Checklist, actions.checklist],
    [t.install, t.Summary, actions.summary],
  ] as const;
  return <section aria-label={t.quick} className="quickStart">
    <h3>{t.quick}</h3>
    <ol>{steps.map(([text, destination, jump], index) => <li key={destination}>
      <span aria-hidden="true">{index + 1}</span>
      <div>{text}<button className="link" onClick={jump}>{destination}<ArrowRight/></button></div>
    </li>)}</ol>
    <button className="icon" aria-label={t.dismiss} onClick={actions.dismiss}><X/></button>
  </section>;
}
