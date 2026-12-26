import { useMemo, useState } from "react";
import { Download, NotebookText, Search } from "lucide-react";
import { logsCsv } from "../../lib/csv";
import { filterLogs, type LogFilters } from "../../lib/logFilters";
import { SymptomTagSchema, type LogEntry, type TemperatureUnit } from "../../lib/schemas";
import { label } from "../ui/care";
import { downloadFile } from "../ui/download";
import Records from "../ui/Records";

const initial: LogFilters = { alertsOnly: false, symptoms: [], query: "" };

export default function LogHistory({ logs, unit, remove }: {
  logs: LogEntry[]; unit: TemperatureUnit; remove: (id: string) => void;
}) {
  const [filters, setFilters] = useState(initial);
  const [exportFailed, setExportFailed] = useState(false);
  const { symptoms, query, alertsOnly } = filters;
  const visible = useMemo(() => filterLogs(logs, filters), [logs, filters]);
  const present = new Set(logs.flatMap(entry => entry.symptoms));

  function exportAll() {
    setExportFailed(false);
    try {
      downloadFile(new Blob([logsCsv(logs)], { type: "text/csv;charset=utf-8" }), "logs");
    } catch {
      setExportFailed(true);
    }
  }

  return <section className="panel">
    <div className="panelHead logHead">
      <h3><NotebookText/>Log History</h3>
      <button className="link" disabled={!logs.length} onClick={exportAll}>
        <Download/>Export CSV · All entries
      </button>
    </div>
    {exportFailed && <p role="alert" className="warning">Could not export the log.</p>}
    {logs.length > 0 && <div className="logFilters">
      <label className="logSearch"><Search size={17}/>
        <input type="search" aria-label="Search notes or symptoms" placeholder="Search notes or symptoms"
          value={query} onChange={event => setFilters({ ...filters, query: event.target.value })}/>
      </label>
      <div className="filterRow" role="group" aria-label="Alert level">
        {[false, true].map(value => <button key={String(value)} aria-pressed={alertsOnly === value}
          onClick={() => setFilters({ ...filters, alertsOnly: value })}>
          {value ? "Watch & Urgent" : "All"}
        </button>)}
      </div>
      {(present.size > 0 || symptoms.length > 0) &&
        <div className="filterRow" role="group" aria-label="Filter by symptom">
          {SymptomTagSchema.options.map(tag => {
            const selected = symptoms.includes(tag);
            if (!present.has(tag) && !selected) return null;
            return <button key={tag} aria-pressed={selected} onClick={() => setFilters({
              ...filters, symptoms: selected ? symptoms.filter(item => item !== tag) : [...symptoms, tag],
            })}>{label(tag)}</button>;
          })}
        </div>}
      <div className="filterCount">
        <span role="status">Showing {visible.length} of {logs.length} entries</span>
        <button className="link" onClick={() => setFilters(initial)}>Clear filters</button>
      </div>
    </div>}
    {logs.length > 0 && !visible.length ? <p className="empty">No entries match these filters.</p> :
      <Records logs={visible} unit={unit} detailed remove={id => {
        if (logs.length === 1) setFilters(initial);
        remove(id);
      }}/>}
  </section>;
}
