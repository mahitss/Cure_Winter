import { ArrowRight, X } from "lucide-react";

export type GuideActions = {
  dismiss: () => void;
  checklist: () => void;
  summary: () => void;
};

export default function QuickStart({ actions, openLog }: { actions: GuideActions; openLog: () => void }) {
  const steps = [
    ["Review the alert and temperature trend.", "Log", openLog],
    ["Use Clear Data before tracking real entries.", "Checklist", actions.checklist],
    ["Print the 1-page summary or install offline.", "Summary", actions.summary],
  ] as const;
  return <section aria-label="Quick Start" className="quickStart">
    <h3>Quick Start</h3>
    <ol>{steps.map(([text, destination, jump], index) => <li key={destination}>
      <span aria-hidden="true">{index + 1}</span>
      <div>{text}<button className="link" onClick={jump}>{destination}<ArrowRight/></button></div>
    </li>)}</ol>
    <button className="icon" aria-label="Dismiss Quick Start" onClick={actions.dismiss}><X/></button>
  </section>;
}
