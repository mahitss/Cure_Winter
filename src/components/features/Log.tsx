import { useState } from "react";
import { Download, NotebookText, Plus } from "lucide-react";
import { logsCsv } from "../../lib/csv";
import { downloadFile } from "../ui/download";
import { LogEntrySchema, SymptomTagSchema, TemperatureUnitSchema, type LogEntry } from "../../lib/schemas";
import { label, newId, type Care } from "../ui/care";
import Records from "../ui/Records";

export default function Log({ state, update, logs }: Care & { logs: LogEntry[] }) {
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [exportFailed, setExportFailed] = useState(false);
  const { profile } = state;
  const unit = profile.tempUnitPreference;

  return <div className="columns logGrid">
    <section className="panel">
      <div className="panelHead"><h3><Plus/>New Entry</h3></div>
      <form className="pad" onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const parsed = LogEntrySchema.safeParse({
          id: newId(), timestamp: new Date().toISOString(), unit,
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
        setNotes("");
        setError("");
        window.scrollTo(0, 0);
      }}>
        {state.seeded && <p>Entries here are for the demo. Select Clear Data to start a personal log.</p>}
        <div className="fields">
          <label>Temperature (°{unit})<input key={unit} type="number" name="temperature" step="any" placeholder="Optional"/></label>
          <div className="actions">{TemperatureUnitSchema.options.map(u =>
            <button type="button" key={u} aria-pressed={unit === u} className="outline"
              onClick={() => update({ profile: { ...profile, tempUnitPreference: u, updatedAt: new Date().toISOString() } })}>
              °{u}
            </button>)}</div>
        </div>
        <fieldset><legend>Symptoms</legend><div className="chips">
          {SymptomTagSchema.options.map(tag => <label key={tag}>
            <input type="checkbox" name="symptoms" value={tag}/>{label(tag)}
          </label>)}
        </div></fieldset>
        <label>Cycle day<input name="day" type="number" step="any" defaultValue={profile.cycleDay} placeholder="Optional"/></label>
        <label>Notes <span className="counter">{notes.length}/500</span>
          <textarea rows={3} maxLength={500} value={notes} onChange={event => setNotes(event.target.value)}/>
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary"><Plus/>Add Entry</button>
      </form>
    </section>
    <section className="panel">
      <div className="panelHead logHead">
        <h3><NotebookText/>Log History ({logs.length})</h3>
        <button className="link" disabled={!logs.length} onClick={() => {
          setExportFailed(false);
          try {
            downloadFile(new Blob([logsCsv(logs)], { type: "text/csv;charset=utf-8" }), "logs");
          } catch {
            setExportFailed(true);
          }
        }}><Download/>Export CSV</button>
      </div>
      {exportFailed && <p role="alert" className="warning">Could not export the log.</p>}
      <Records logs={logs} unit={unit} detailed
        remove={id => update({ logs: logs.filter(entry => entry.id !== id) })}/>
    </section>
  </div>;
}
