import { Trash2 } from "lucide-react";
import { Fragment, useState } from "react";
import type { LogEntry, TemperatureUnit } from "../../lib/schemas";
import { label, reading, time } from "./care";

export default function Records({ logs, unit, remove, detailed = false }: {
  logs: LogEntry[]; unit: TemperatureUnit; remove?: (id: string) => void; detailed?: boolean;
}) {
  const [pending, setPending] = useState<string>();
  if (!logs.length) return <p className="empty">No entries yet. Log a temperature or symptom to begin.</p>;
  return <table>
    <thead><tr><th>Date &amp; time</th><th>Temp.</th><th>Symptoms</th>{remove && <th aria-label="Actions"/>}</tr></thead>
    <tbody>{logs.map(entry => <Fragment key={entry.id}><tr>
      <td>{time(entry.timestamp)}{detailed && entry.cycleDay && <small>Day {entry.cycleDay}</small>}</td>
      <td><strong>{reading(entry, unit)}</strong></td>
      <td><div className="tags">{entry.symptoms.length
        ? entry.symptoms.map((tag,i) => <span key={i}>{label(tag)}</span>) : "—"}</div>
        {detailed && entry.notes && <p className="notes">{entry.notes}</p>}</td>
      {remove && <td><button aria-label={"Delete entry " + time(entry.timestamp)}
        className="icon" onClick={() => setPending(entry.id)}><Trash2/></button></td>}
    </tr>
    {remove && pending === entry.id && <tr><td colSpan={4}>
      <div className="confirm" role="alert">Delete this entry?
        <button onClick={() => setPending(undefined)}>Cancel</button>
        <button className="danger" onClick={() => {
          remove(entry.id);
          setPending(undefined);
        }}>Delete</button>
      </div>
    </td></tr>}
    </Fragment>)}</tbody>
  </table>;
}
