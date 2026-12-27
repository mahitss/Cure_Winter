import { useLanguage } from "../layout/Language";
import { Trash2 } from "lucide-react";
import { Fragment, useState } from "react";
import type { LogEntry, TemperatureUnit } from "../../lib/schemas";
import { reading, time } from "./care";

export default function Records({ logs, unit, remove, detailed = false }: {
  logs: LogEntry[]; unit: TemperatureUnit; remove?: (id: string) => void; detailed?: boolean;
}) {
  const { t } = useLanguage();
  const [pending, setPending] = useState<string>();
  if (!logs.length) return <p className="empty">{t.emptyLog}</p>;
  return <table>
    <thead><tr><th>{t.dateTime}</th><th>{t.tempShort}</th><th>{t.symptoms}</th>{remove && <th aria-label={t.actions}/>}</tr></thead>
    <tbody>{logs.map(entry => <Fragment key={entry.id}><tr>
      <td>{time(entry.timestamp)}{detailed && entry.cycleDay && <small>{t.day} {entry.cycleDay}</small>}</td>
      <td><strong>{reading(entry, unit)}</strong></td>
      <td><div className="tags">{entry.symptoms.length
        ? entry.symptoms.map((tag,i) => <span key={i}>{t[tag]}</span>) : "—"}</div>
        {detailed && entry.notes && <p className="notes">{entry.notes}</p>}</td>
      {remove && <td><button aria-label={t.deleteEntry + time(entry.timestamp)}
        className="icon" onClick={() => setPending(entry.id)}><Trash2/></button></td>}
    </tr>
    {remove && pending === entry.id && <tr><td colSpan={4}>
      <div className="confirm" role="alert">{t.deletePrompt}
        <button onClick={() => setPending(undefined)}>{t.cancel}</button>
        <button className="danger" onClick={() => {
          remove(entry.id);
          setPending(undefined);
        }}>{t.del}</button>
      </div>
    </td></tr>}
    </Fragment>)}</tbody>
  </table>;
}
