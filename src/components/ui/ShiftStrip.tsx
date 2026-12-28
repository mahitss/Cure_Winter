import { useUnit } from "../layout/DisplayUnit";
import { reading } from "./care";
import type { LogEntry } from "../../lib/schemas";
import { shiftTimeline } from "../../lib/shift";
import { useLanguage } from "../layout/Language";

const colors = { normal: "#087580", watch: "#a55b00", urgent: "#be123c" };

export default function ShiftStrip({ logs, end }: { logs: LogEntry[]; end: number }) {
  const displayUnit = useUnit();
  const { lang, t } = useLanguage();
  const hi = lang === "hi";
  const { points, gaps, markers } = shiftTimeline(logs, end);
  const periods = hi ? ["सुबह", "दोपहर", "शाम", "रात"] : ["Morning", "Afternoon", "Evening", "Night"];
  const title = hi ? "देखभाल के पिछले 24 घंटे" : "24-hour shift";
  const time = (ms: number) => new Date(ms).toLocaleTimeString(hi ? "hi-IN" : "en-GB",
    { hour: "2-digit", minute: "2-digit", hour12: false });
  const stamp = (ms: number) => new Date(ms).toLocaleString(hi ? "hi-IN" : "en-GB",
    { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
  const gap = hi ? "टूटी रेखा · 8 घंटे से अधिक कोई रीडिंग नहीं" : "Dashed · over 8 hours without a reading";
  return <section className="shiftStrip" aria-label={title}>
    <div><h3>{title}</h3><small>{stamp(end - 86400000)} → {stamp(end)}</small></div>
    {points.length ? <>
      <svg width="100%" height="40" role="img" aria-label={points.map(p =>
        time(p.time) + " " + reading(p.entry, displayUnit) + " " + t[p.level]).join(", ")}>
        <line x2="100%" y1="20" y2="20" stroke="#b4c4d1"/>
        {gaps.map(g => <rect key={g.x} x={g.x+"%"} width={g.width+"%"} y="10" height="20" rx="3"
          fill="#eef2f6" stroke="#94a3b8" strokeDasharray="3 3"/>)}
        {markers.map(x => <line key={x} x1={x+"%"} x2={x+"%"} y1="6" y2="34" stroke="#94a3b8"/>)}
        {points.map(p => <circle key={p.entry.id} cx={p.x+"%"} cy={p.level === "urgent" ? 9 : p.level === "watch" ? 20 : 31}
          r="5" fill={colors[p.level]} stroke="white" strokeWidth="1.5">
          <title>{time(p.time)} · {reading(p.entry, displayUnit)} · {t[p.level]}</title>
        </circle>)}
      </svg>
      <div className="shiftBins">{periods.map((period, i) =>
        <span key={period}>{period} <b>{points.filter(p => p.period === i).length}</b></span>)}</div>
      <div className="shiftKey">{(["normal", "watch", "urgent"] as const).map(level =>
        <span key={level} style={{ color: colors[level] }}>● {t[level]}</span>)}
        {!!gaps.length && <span>{gap}</span>}</div>
    </> : <p>{t.scopeNoTemp}</p>}
  </section>;
}
