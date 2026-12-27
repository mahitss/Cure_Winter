import { useLanguage } from "../layout/Language";
import { useState } from "react";
import { ChartLine } from "lucide-react";
import type { LogEntry, TemperatureUnit } from "../../lib/schemas";
import { evaluateTriage, toCelsius, toFahrenheit } from "../../lib/triage";
import { patternInsights } from "../../lib/patterns";
import { label, time } from "./care";

function Plot({ logs, unit }: { logs: LogEntry[]; unit: TemperatureUnit }) {
  const [hovered, setHovered] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const convert = unit === "F" ? toFahrenheit : toCelsius;
  const points = logs.flatMap(log => log.temperature === undefined ? [] : [{
    id: log.id,
    level: label(evaluateTriage([log], 24, Date.parse(log.timestamp)).level),
    time: Date.parse(log.timestamp),
    label: time(log.timestamp),
    value: convert(log.temperature, log.unit),
  }]).sort((a, b) => a.time - b.time);
  const first = points[0];
  const last = points[points.length - 1];
  if (!first) return <p className="empty">No readings in the last 24 hours. Log a temperature to start a trend.</p>;
  if (points.length === 1) return <p className="empty">
    {first.value.toFixed(1)}°{unit} at {first.label}. Add another reading to see a trend.
  </p>;

  const watch = unit === "F" ? 99.5 : 37.5;
  const urgent = unit === "F" ? 100.4 : 38;
  const low = Math.min(watch, ...points.map(p => p.value));
  const high = Math.max(urgent, ...points.map(p => p.value));
  const y = (v: number) => 14 + (high - v) * 104 / (high - low);
  // Prioritize the reference labels and avoid overlapping ticks at extreme ranges.
  const ticks: number[] = [];
  for (const value of [urgent, watch, high, low]) {
    if (ticks.every(tick => Math.abs(y(tick) - y(value)) >= 16)) ticks.push(value);
  }
  const span = last.time - first.time;
  const coords = points.map((p, i) => ({
    ...p, x: span ? (p.time - first.time) * 100 / span : i * 100 / (points.length - 1),
    y: y(p.value),
  }));
  const path = coords.map(p => p.x + "," + p.y).join(" ");
  const describe = (p: typeof first) => p.value.toFixed(1) + "°" + unit + " at " + p.label;
  const selected = coords.find(point => point.id === (hovered ?? focused));
  return <div className="plot">
    <div className="readingStrip">
      {selected ? <>
        <span>{selected.label}</span>
        <strong>{selected.value.toFixed(1)}°{unit}</strong>
        <span>{selected.level}</span>
      </> : "Hover or focus a point to inspect a reading"}
    </div>
    <div className="legend">
      <span>Watch {watch.toFixed(1)}°{unit}</span>
      <span>Urgent {urgent.toFixed(1)}°{unit}</span>
    </div>
    <svg width="100%" height="156" role="img" aria-label={
      `Temperature trend over the last 24 hours. ${points.length} readings from ${describe(first)} to ${describe(last)}. Watch ${watch}°${unit}, urgent ${urgent}°${unit}.`
    }>
      <g fill="#485d72" fontSize="12">
        {ticks.map(v => <g key={v}>
          <text x="0" y={y(v) + 4}>{v.toFixed(1)}°</text>
          <line x1="48" x2="100%" y1={y(v)} y2={y(v)} stroke="#dee7ec"/>
        </g>)}
        <text x="48" y="149">{first.label}</text>
        <text x="100%" textAnchor="end" y="149">{last.label}</text>
      </g>
      <svg x="48" width="calc(100% - 56px)" height="132" overflow="visible">
        <line x2="100%" y1={y(watch)} y2={y(watch)} stroke="#a76300" strokeDasharray="5 4"/>
        <line x2="100%" y1={y(urgent)} y2={y(urgent)} stroke="#bb394b" strokeDasharray="5 4"/>
        <svg width="100%" height="132" viewBox="0 0 100 132" preserveAspectRatio="none">
          <polygon points={`0,126 ${path} 100,126`} fill="#087b87" fillOpacity=".07"/>
          <polyline points={path} fill="none" stroke="#086b79" strokeWidth="2.5"
            strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
        </svg>
        {coords.map(p => <circle key={p.id} cx={p.x + "%"} cy={p.y} r="4"
          className="readingPoint" tabIndex={0} role="img"
          aria-label={describe(p) + ", " + p.level}
          onPointerEnter={() => setHovered(p.id)} onPointerLeave={() => setHovered(undefined)}
          onFocus={() => { setHovered(undefined); setFocused(p.id); }}
          onBlur={() => setFocused(undefined)}
          fill="white" stroke="#086b79" strokeWidth="2.5"/>)}
      </svg>
    </svg>
  </div>;
}

export default function TemperatureChart({ logs, unit }: { logs: LogEntry[]; unit: TemperatureUnit }) {
  const { t } = useLanguage();
  const insights = patternInsights(logs);
  return <section className="trend">
    {insights.length > 0 && <div className="patterns" aria-label="Pattern Insight" role="group">
      {insights.map(insight => <p key={insight.id}>
        <strong>Pattern Insight · {insight.title}</strong> {insight.detail}
      </p>)}
    </div>}
    <div className="panelHead"><h3><ChartLine/>{t.trend}</h3><small>{t.last}</small></div>
    <Plot logs={logs} unit={unit}/>
  </section>;
}
