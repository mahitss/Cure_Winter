"use client";

import { useLanguage, LanguageSwitch } from "./Language";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import {
  Activity, ClipboardCheck, FileText, FlaskConical, LayoutDashboard,
  Plus, Printer, RotateCcw, Trash2,
} from "lucide-react";
import { FrostShieldStateSchema, type FrostShieldState } from "../../lib/schemas";
import {
  createSeededState, loadState, parseStoredState, readStoredState, resetToSeededState,
  rollChecklist, saveState, STORAGE_KEY,
} from "../../lib/storage";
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
  const { t, lang } = useLanguage();
  const [state, setState] = useState<FrostShieldState>();
  const [now, setNow] = useState(0);
  const [view, setView] = useState<View>("Overview");
  const [pending, confirm] = useState<"Reset Demo" | "Clear Data" | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [guideDismissed, dismissGuide] = useState(false);
  const [synced, setSynced] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [conflictError, setConflictError] = useState("");
  const baseline = useRef<FrostShieldState | undefined>(undefined);

  const refreshDay = useEffectEvent(() => {
    const record = state ?? loadState();
    const now = new Date();
    const current = rollChecklist(record, now);
    if (!state || current !== record) {
      // A background tab must not overwrite newer edits or a corrupt snapshot at midnight.
      const stored = state ? readStoredState() : record;
      const next = stored && !failed ? rollChecklist(stored, now) : current;
      if (stored && !failed) {
        const saved = next === stored || saveState(next);
        baseline.current = saved ? FrostShieldStateSchema.parse(next) : stored;
        setFailed(!saved);
      }
      setState(next);
    }
    setNow(now.getTime());
  });

  function acceptUpdate(incoming: FrostShieldState) {
    baseline.current = incoming;
    setState(rollChecklist(incoming, new Date()));
    setNow(Date.now());
    setSynced(true);
    setFailed(false);
    setConflict(false);
    setConflictError("");
    confirm(null);
  }

  const syncStorage = useEffectEvent((event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      // A newer write may already have superseded this queued event.
      if (event.storageArea !== window.localStorage ||
          window.localStorage.getItem(STORAGE_KEY) !== event.newValue) return;
    } catch {
      return;
    }
    const incoming = parseStoredState(event.newValue);
    if (!incoming) return;
    if (failed) {
      setConflictError("");
      setConflict(true);
      confirm(null);
      return;
    }
    acceptUpdate(incoming);
  });

  useEffect(() => {
    if (!synced) return;
    const timeout = setTimeout(() => setSynced(false), 5000);
    return () => clearTimeout(timeout);
  }, [synced]);

  useEffect(() => {
    const refresh = () => refreshDay();
    const sync = (event: StorageEvent) => syncStorage(event);
    window.addEventListener("storage", sync);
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
      window.removeEventListener("storage", sync);
    };
  }, []);

  function go(next: View) {
    setNow(Date.now());
    setView(next);
    confirm(null);
    window.scrollTo(0, 0);
  }

  function apply(next: FrostShieldState, persisted: boolean) {
    if (persisted) baseline.current = FrostShieldStateSchema.parse(next);
    setConflict(false);
    setConflictError("");
    setSynced(false);
    setFailed(!persisted);
    setState(next);
    setNow(Date.now());
  }

  const update: Care["update"] = (changes) => {
    if (!state) return;
    const next = { ...state, ...changes, updatedAt: new Date().toISOString() };
    const stored = readStoredState();
    if (conflict || (stored && JSON.stringify(stored) !== JSON.stringify(baseline.current))) {
      // Preserve both versions if an edit races a storage event or a failed save.
      setState(next);
      setNow(Date.now());
      setFailed(true);
      setConflict(true);
      setSynced(false);
      return;
    }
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
      // Replace in one write so a failed save cannot erase the previous snapshot.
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
  const date = new Date(now).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });

  return <>
    <div className="masthead">
    <header>
      <div className="wrap toolbar">
        {brand}
        {state?.seeded && <span className="badge"><FlaskConical size={15}/>{t.demo}</span>}
        {state && <div className="actions">
          <button onClick={() => confirm("Reset Demo")}><RotateCcw/>{t.reset}</button>
          <button onClick={() => confirm("Clear Data")}><Trash2/>{t.clear}</button>
          <LanguageSwitch/>
        </div>}
      </div>
      {pending && <div className="wrap confirm" role="alert">
        <span>{pending === "Reset Demo" ? t.resetPrompt :
          t.clearPrompt}</span>
        <button onClick={() => confirm(null)}>{t.cancel}</button>
        <button className="danger" onClick={replaceData}>{pending === "Reset Demo" ? t.confirmReset : t.confirmClear}</button>
      </div>}
    </header>
    <nav aria-label={t.care}><div className="wrap" role="tablist" aria-label={t.care}>
      {tabs.map(([name, short, Icon], index) => <button key={name} aria-label={t[name]}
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
        <Icon/><span className="wide">{t[name]}</span><span className="small">{t[short]}</span>
      </button>)}
    </div></nav>
      {synced && <p className="syncNotice wrap" role="status">Synced update from another tab</p>}
      {conflict ? <div role="alert" className="warning wrap">
        <span>Another tab saved changes. This tab has unsaved edits. Choose which record to keep.</span>
        <button onClick={() => {
          const saved = readStoredState();
          if (saved) acceptUpdate(saved);
          else setConflictError("The saved record is no longer available.");
        }}>Use saved record</button>
        <button onClick={() => {
          if (state && saveState(state)) apply(state, true);
          else setConflictError("Could not save. Check available browser storage and try again.");
        }}>Replace with this tab</button>
        {conflictError && <span>{conflictError}</span>}
      </div> : failed && <div role="alert" className="warning wrap">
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
          <div><h2>{view === "Overview" ? t.today : t[view]}</h2><p>{date}</p></div>
          {view === "Overview" && <div className="actions">
            <button className="primary" onClick={() => go("Symptom & Fever Log")}><Plus/>{t.log}</button>
            <button className="outline" onClick={() => go("Clinic Summary")}><Printer/>{t.print}</button>
          </div>}
          {summary && <button className="primary" onClick={() => window.print()}><Printer/>{t.pdf}</button>}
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
