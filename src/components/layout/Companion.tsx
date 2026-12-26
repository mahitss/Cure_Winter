"use client";

import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import {
  Activity, ClipboardCheck, FileText, FlaskConical, LayoutDashboard,
  Plus, Printer, RotateCcw, Trash2,
} from "lucide-react";
import type { FrostShieldState } from "../../lib/schemas";
import { clearAllData, createSeededState, loadState, readStoredState, resetToSeededState, rollChecklist, saveState } from "../../lib/storage";
import { evaluateTriage } from "../../lib/triage";
import type { Care } from "../ui/care";
import Overview from "../features/Overview";
import Log from "../features/Log";
import Checklist from "../features/Checklist";
import Summary from "../features/Summary";
import Alert from "../ui/Alert";

const tabs = [
  ["Overview", "Overview", LayoutDashboard],
  ["Symptom & Fever Log", "Log", Activity],
  ["Winter Safety Checklist", "Checklist", ClipboardCheck],
  ["Clinic Summary", "Summary", FileText],
] as const;
type View = typeof tabs[number][0];

export default function Companion({ brand }: { brand: ReactNode }) {
  const [state, setState] = useState<FrostShieldState>();
  const [now, setNow] = useState(0);
  const [view, setView] = useState<View>("Overview");
  const [pending, confirm] = useState<"Reset Demo" | "Clear Data" | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [guideDismissed, dismissGuide] = useState(false);

  const refreshDay = useEffectEvent(() => {
    const record = state ?? loadState();
    const now = new Date();
    const current = rollChecklist(record, now);
    if (!state || current !== record) {
      // A background tab must not overwrite newer edits or a corrupt snapshot at midnight.
      const stored = state ? readStoredState() : record;
      const next = stored && !failed ? rollChecklist(stored, now) : current;
      if (stored && !failed && next !== stored) setFailed(!saveState(next));
      setState(next);
    }
    setNow(now.getTime());
  });

  useEffect(() => {
    const refresh = () => refreshDay();
    const frame = requestAnimationFrame(refresh);
    const timer = setInterval(refresh, 30000);
    let midnight: ReturnType<typeof setTimeout>;
    function scheduleMidnight() {
      const next = new Date();
      next.setHours(24, 0, 0, 0);
      midnight = setTimeout(() => {
        refresh();
        scheduleMidnight();
      }, Math.max(1, next.getTime() - Date.now()));
    }
    scheduleMidnight();
    window.addEventListener("focus", refresh);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      clearTimeout(midnight);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  function go(next: View) {
    setNow(Date.now());
    setView(next);
    confirm(null);
    window.scrollTo(0, 0);
  }

  function apply(next: FrostShieldState, persisted: boolean) {
    setFailed(!persisted);
    setState(next);
    setNow(Date.now());
  }

  const update: Care["update"] = (changes) => {
    if (!state) return;
    const next = { ...state, ...changes, updatedAt: new Date().toISOString() };
    apply(next, saveState(next));
  };

  function restore(record: FrostShieldState) {
    const current = rollChecklist(record, new Date());
    if (!saveState(current)) return false;
    apply(current, true);
    confirm(null);
    return true;
  }

  function replaceData() {
    if (pending === "Reset Demo") {
      dismissGuide(false);
      const { state, persisted } = resetToSeededState();
      apply(state, persisted);
    } else {
      const fresh = createSeededState();
      const blank: FrostShieldState = {
        ...fresh, seeded: false, logs: [],
        profile: { updatedAt: fresh.updatedAt, tempUnitPreference: "F" },
        checklist: fresh.checklist.map(item => ({ ...item, checked: false })),
      };
      clearAllData();
      apply(blank, saveState(blank));
    }
    setRevision(n => n + 1);
    go("Overview");
  }

  const logs = [...(state?.logs ?? [])].sort((a,b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  const recent = logs.filter(entry => {
    const age = now - Date.parse(entry.timestamp);
    return age >= 0 && age <= 86400000;
  });
  const alert = evaluateTriage(logs, 24, now);
  const summary = view === "Clinic Summary";
  const date = new Date(now).toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });

  return <>
    <div className="masthead">
    <header>
      <div className="wrap toolbar">
        {brand}
        {state?.seeded && <span className="badge"><FlaskConical size={15}/>Demo Data</span>}
        {state && <div className="actions">
          <button onClick={() => confirm("Reset Demo")}><RotateCcw/>Reset Demo</button>
          <button onClick={() => confirm("Clear Data")}><Trash2/>Clear Data</button>
        </div>}
      </div>
      {pending && <div className="wrap confirm" role="alert">
        <span>{pending === "Reset Demo" ? "Replace all entries and profile details with demo data?" :
          "Erase all saved details and start a blank personal record?"} This cannot be undone.</span>
        <button onClick={() => confirm(null)}>Cancel</button>
        <button className="danger" onClick={replaceData}>Confirm {pending}</button>
      </div>}
    </header>
    <nav aria-label="Care screens"><div className="wrap" role="tablist" aria-label="Care screens">
      {tabs.map(([name, short, Icon], index) => <button key={name} aria-label={name}
        id={"tab-" + index} role="tab" aria-selected={view === name} aria-controls={"panel-" + index}
        tabIndex={view === name ? 0 : -1} onClick={() => go(name)}
        onKeyDown={event => {
          const targets: Record<string, number> = {
            ArrowRight: (index + 1) % tabs.length,
            ArrowLeft: (index + tabs.length - 1) % tabs.length,
            Home: 0, End: tabs.length - 1,
          };
          const target = targets[event.key];
          if (typeof target !== "number") return;
          event.preventDefault();
          go(tabs[target][0]);
          document.getElementById("tab-" + target)?.focus();
        }}>
        <Icon/><span className="wide">{name}</span><span className="small">{short}</span>
      </button>)}
    </div></nav>
      {failed && <div role="alert" className="warning wrap">
        <span>Save failed. Changes may be lost on reload and older data may remain.</span>
        <button onClick={() => update({})}>Retry save</button>
      </div>}
    </div>
    <main className="wrap" key={revision}>
      {tabs.map(([name], index) => <div key={name} role="tabpanel" id={"panel-" + index}
        aria-labelledby={"tab-" + index} hidden={view !== name} tabIndex={0}>
      {view === name && <>
      {!state ? <p role="status">Loading local records…</p> : <>
        <div className="heading">
          <div><h2>{view === "Overview" ? "Today’s Overview" : view}</h2><p>{date}</p></div>
          {view === "Overview" && <div className="actions">
            <button className="primary" onClick={() => go("Symptom & Fever Log")}><Plus/>Log Temperature/Symptom</button>
            <button className="outline" onClick={() => go("Clinic Summary")}><Printer/>Print Clinic Summary</button>
          </div>}
          {summary && <button className="primary" onClick={() => window.print()}><Printer/>Print / Save as PDF</button>}
        </div>
        {view === "Overview" && <Overview state={state} update={update} alert={alert} restore={restore} now={now}
          logs={logs} recent={recent} openLog={() => go("Symptom & Fever Log")}
          guide={state.seeded && !guideDismissed ? {
            dismiss: () => dismissGuide(true),
            checklist: () => go("Winter Safety Checklist"),
            summary: () => go("Clinic Summary"),
          } : undefined} />}
        {view === "Symptom & Fever Log" && <>
          <Alert result={alert}/><Log state={state} update={update} logs={logs}/>
        </>}
        {view === "Winter Safety Checklist" && <Checklist state={state} update={update}/>}
        {summary && <Summary state={state} recent={recent} alert={alert} date={date} update={update}/>}
      </>}
      </>}
      </div>)}
    </main>
  </>;
}
