import { useLanguage } from "../layout/Language";
import VoiceEntry from "./VoiceEntry";
import { useState } from "react";
import { Plus } from "lucide-react";
import { LogEntrySchema, SymptomTagSchema, TemperatureUnitSchema, type LogEntry } from "../../lib/schemas";
import { label, newId, type Care } from "../ui/care";
import { parseQuickLog, type QuickDraft } from "../../lib/quickLog";
import LogHistory from "./LogHistory";

export default function Log({ state, update, logs }: Care & { logs: LogEntry[] }) {
  const { t } = useLanguage();
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const { profile } = state;
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<(QuickDraft & { source: string }) | null>(null);
  const stale = draft && draft.source !== text;
  const [parseError, setParseError] = useState(false);
  const unit = draft?.unit ?? profile.tempUnitPreference;
  const summary = draft && [
    draft.temperature !== undefined && draft.temperature + "°" + unit,
    draft.symptoms.map(tag => tag.replaceAll("_", " ")).join(", "),
    draft.notes && "notes", draft.when,
  ].filter(Boolean).join(" · ");

  function parse(source: string) {
    setText(source);
    const result = parseQuickLog(source);
    setParseError(!result);
    if (!result) return;
    setDraft({ ...result, source });
    setNotes(result.notes);
    setError("");
  }

  return <div className="logGrid">
    <section className="panel entryCard">
      <div className="panelHead"><h3><Plus/>New Entry</h3></div>
      <form className="quickLog" onSubmit={event => {
        event.preventDefault();
        parse(text);
      }}>
        <input aria-label="Quick Log" placeholder="e.g. 101.8 fever, chills and cough 20m ago"
          maxLength={500} value={text} onChange={event => {
            setText(event.target.value);
            setParseError(false);
          }}/>
        <button className="outline">{t.parse}</button>
        <VoiceEntry onText={parse}/>
        {parseError && <p role="alert">Check the text or enter one reading manually.</p>}
        {draft && <p role="status">{stale ? "Text changed. Parse again or discard the draft." :
          "Parsed: " + summary + " — review & save"}</p>}
      </form>
      <form className="pad" key={draft?.timestamp ?? "manual"} onSubmit={event => {
        event.preventDefault();
        if (stale) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        const parsed = LogEntrySchema.safeParse({
          id: newId(), timestamp: draft?.timestamp ?? new Date().toISOString(), unit,
          temperature: data.get("temperature") ? Number(data.get("temperature")) : undefined,
          symptoms: data.getAll("symptoms"), notes,
          cycleDay: data.get("day") ? Number(data.get("day")) : undefined,
        });
        if (!parsed.success) {
          const issue = parsed.error.issues[0];
          return setError(issue.path[0] === "cycleDay" ? "Cycle day must be a positive whole number." : issue.message);
        }
        const entry = parsed.data;
        if (entry.temperature === undefined && !entry.symptoms.length && !entry.notes) {
          return setError("Add a temperature, symptom or note.");
        }
        update({ logs: [entry, ...logs] });
        form.reset();
        setDraft(null);
        setText("");
        setParseError(false);
        setNotes("");
        setError("");
        window.scrollTo(0, 0);
      }}>
        {state.seeded && <p>Entries here are for the demo. Select Clear Data to start a personal log.</p>}
        <div className="fields">
          <label>Temperature (°{unit})<input key={unit} defaultValue={draft?.temperature} type="number" name="temperature" step="any" placeholder="Optional"/></label>
          <div className="actions">{TemperatureUnitSchema.options.map(u =>
            <button type="button" key={u} aria-pressed={unit === u} className="outline"
              onClick={() => draft ? setDraft({ ...draft, unit: u }) : update({ profile: { ...profile, tempUnitPreference: u, updatedAt: new Date().toISOString() } })}>
              °{u}
            </button>)}</div>
        </div>
        <fieldset><legend>Symptoms</legend><div className="chips">
          {SymptomTagSchema.options.map(tag => <label key={tag}>
            <input type="checkbox" name="symptoms" value={tag} defaultChecked={draft?.symptoms.includes(tag)}/>{label(tag)}
          </label>)}
        </div></fieldset>
        <label>Cycle day<input name="day" type="number" step="any" defaultValue={profile.cycleDay} placeholder="Optional"/></label>
        <label>Notes <span className="counter">{notes.length}/500</span>
          <textarea rows={2} maxLength={500} value={notes} onChange={event => setNotes(event.target.value)}/>
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={Boolean(stale)}><Plus/>{t.add}</button>
        {draft && <button type="button" className="link" onClick={() => {
          setDraft(null);
          setNotes("");
          setError("");
          setText("");
          setParseError(false);
        }}>Discard parsed entry</button>}
      </form>
    </section>
    <LogHistory logs={logs} unit={unit}
      remove={id => update({ logs: logs.filter(entry => entry.id !== id) })}/>
  </div>;
}
