import { useUnit } from "../layout/DisplayUnit";
import { appendAction, careActions } from "../../lib/familyUpdate";
import { useLanguage } from "../layout/Language";
import VoiceEntry from "./VoiceEntry";
import { useState } from "react";
import { Plus } from "lucide-react";
import { LogEntrySchema, SymptomTagSchema, TemperatureUnitSchema, type LogEntry } from "../../lib/schemas";
import { newId, type Care } from "../ui/care";
import { parseQuickLog, type QuickDraft } from "../../lib/quickLog";
import LogHistory from "./LogHistory";

const starters = [
  ["100.8°F", "chills"], ["99.6°F", "cough"], ["101.5°F", "shortness_of_breath"],
] as const;

export default function Log({ state, update, logs }: Care & { logs: LogEntry[] }) {
  const displayUnit = useUnit();
  const { t, lang } = useLanguage();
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
    draft.symptoms.map(tag => t[tag].toLowerCase()).join(", "),
    draft.notes && t.notes.toLowerCase(), draft.when,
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
      <div className="panelHead"><h3><Plus/>{t.newEntry}</h3></div>
      <form className="quickLog" onSubmit={event => {
        event.preventDefault();
        parse(text);
      }}>
        <input aria-label={t.quickLog} placeholder={t.example}
          maxLength={500} value={text} onChange={event => {
            setText(event.target.value);
            setParseError(false);
          }}/>
        <button className="outline">{t.parse}</button>
        <VoiceEntry onText={parse}/>
        <div className="starters" role="group" aria-label={t.starters}>
          {starters.map(([temp, tag]) => <button type="button" key={tag}
            onClick={() => parse(temp + " " + tag.replaceAll("_", " "))}>
            {temp} + {t[tag].toLowerCase()}
          </button>)}
        </div>
        {parseError && <p role="alert">{t.parseError}</p>}
        {draft && <p role="status">{stale ? t.stale :
          t.parsed + summary + t.reviewSave}</p>}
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
          return setError(issue.path[0] === "cycleDay" ? t.cycleError : issue.path[0] === "temperature" ? t.tempError : issue.message);
        }
        const entry = parsed.data;
        if (entry.temperature === undefined && !entry.symptoms.length && !entry.notes) {
          return setError(t.emptyError);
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
        {state.seeded && <p>{t.demoLog}</p>}
        <div className="fields">
          <label>{t.tempLabel} (°{unit})<input key={unit} defaultValue={draft?.temperature} type="number" name="temperature" step="any" placeholder={t.optional}/></label>
          <div className="actions">{TemperatureUnitSchema.options.map(u =>
            <button type="button" key={u} aria-pressed={unit === u} className="outline" aria-label={t.tempLabel + " °" + u}
              onClick={() => draft ? setDraft({ ...draft, unit: u }) : update({ profile: { ...profile, tempUnitPreference: u, updatedAt: new Date().toISOString() } })}>
              °{u}
            </button>)}</div>
        </div>
        <fieldset><legend>{t.symptoms}</legend><div className="chips">
          {SymptomTagSchema.options.map(tag => <label key={tag}>
            <input type="checkbox" name="symptoms" value={tag} defaultChecked={draft?.symptoms.includes(tag)}/>{t[tag]}
          </label>)}
        </div></fieldset>
        <label>{t.cycleDay}<input name="day" type="number" step="any" defaultValue={profile.cycleDay} placeholder={t.optional}/></label>
        <label>{t.notes} <span className="counter">{notes.length}/500</span>
          <textarea rows={2} maxLength={500} value={notes} onChange={event => setNotes(event.target.value)}/>
        </label>
        <fieldset className="careActions">
          <legend>{t.actionGroup}</legend>
          <div>
            {careActions.map(action => <button type="button" key={action}
              disabled={appendAction(notes, action, lang) === notes}
              onClick={() => setNotes(current => appendAction(current, action, lang))}>
              {t[action]}
            </button>)}
          </div>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={Boolean(stale)}><Plus/>{t.add}</button>
        {draft && <button type="button" className="link" onClick={() => {
          setDraft(null);
          setNotes("");
          setError("");
          setText("");
          setParseError(false);
        }}>{t.discard}</button>}
      </form>
    </section>
    <LogHistory logs={logs} unit={displayUnit}
      remove={id => update({ logs: logs.filter(entry => entry.id !== id) })}/>
  </div>;
}
