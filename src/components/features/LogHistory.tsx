import { useLanguage } from "../layout/Language";
import { useMemo, useState } from "react";
import { Download, NotebookText, Search } from "lucide-react";
import { logsCsv } from "../../lib/csv";
import { filterLogs, type LogFilters } from "../../lib/logFilters";
import { SymptomTagSchema, type LogEntry, type TemperatureUnit } from "../../lib/schemas";
import { downloadFile } from "../ui/download";
import Records from "../ui/Records";

const initial: LogFilters = { alertsOnly: false, symptoms: [], query: "" };

export default function LogHistory({ logs, unit, remove }: {
  logs: LogEntry[]; unit: TemperatureUnit; remove: (id: string) => void;
}) {
  const { t, lang } = useLanguage();
  const [filters, setFilters] = useState(initial);
  const [exportFailed, setExportFailed] = useState(false);
  const { symptoms, query, alertsOnly } = filters;
  const visible = useMemo(() => filterLogs(logs, filters, t), [logs, filters, t]);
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
      <h3><NotebookText/>{t.logHistory}</h3>
      <button className="link" disabled={!logs.length} onClick={exportAll}>
        <Download/>{t.csv}
      </button>
    </div>
    {exportFailed && <p role="alert" className="warning">{t.csvError}</p>}
    {logs.length > 0 && <div className="logFilters">
      <label className="logSearch"><Search size={17}/>
        <input type="search" aria-label={t.search} placeholder={t.search}
          value={query} onChange={event => setFilters({ ...filters, query: event.target.value })}/>
      </label>
      <div className="filterRow" role="group" aria-label={t.level}>
        {[false, true].map(value => <button key={String(value)} aria-pressed={alertsOnly === value}
          onClick={() => setFilters({ ...filters, alertsOnly: value })}>
          {value ? t.alertsOnly : t.all}
        </button>)}
      </div>
      {(present.size > 0 || symptoms.length > 0) &&
        <div className="filterRow" role="group" aria-label={t.bySymptom}>
          {SymptomTagSchema.options.map(tag => {
            const selected = symptoms.includes(tag);
            if (!present.has(tag) && !selected) return null;
            return <button key={tag} aria-pressed={selected} onClick={() => setFilters({
              ...filters, symptoms: selected ? symptoms.filter(item => item !== tag) : [...symptoms, tag],
            })}>{t[tag]}</button>;
          })}
        </div>}
      <div className="filterCount">
        <span role="status">{lang === "hi" ? logs.length + " में से " + visible.length + " प्रविष्टियाँ" : "Showing " + visible.length + " of " + logs.length + " entries"}</span>
        <button className="link" onClick={() => setFilters(initial)}>{t.clearFilters}</button>
      </div>
    </div>}
    {logs.length > 0 && !visible.length ? <p className="empty">{t.noMatches}</p> :
      <Records logs={visible} unit={unit} detailed remove={id => {
        if (logs.length === 1) setFilters(initial);
        remove(id);
      }}/>}
  </section>;
}
