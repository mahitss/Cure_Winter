import { useUnit } from "../layout/DisplayUnit";
import { convertTemperature } from "../../lib/units";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { SymptomTag } from "../../lib/schemas";
import { simulateAlert } from "../../lib/simulation";
import { useLanguage } from "../layout/Language";
import Alert from "../ui/Alert";

const options = ["chills", "cough", "shortness_of_breath"] as const;

export default function Simulator() {
  const displayUnit = useUnit();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [temperature, setTemperature] = useState(98.6);
  const value = convertTemperature(temperature, "F", displayUnit);
  const label = value.toFixed(1) + "°" + displayUnit;
  const [symptoms, setSymptoms] = useState<SymptomTag[]>([]);
  const [pattern, setPattern] = useState(false);
  const { verdict, insights } = simulateAlert(temperature, symptoms, pattern);
  return <>
    <button className="link" aria-expanded={open} aria-controls="simulator"
      onClick={() => setOpen(!open)}><SlidersHorizontal/>{t.simulate}</button>
    <section className="panel simulator" id="simulator" hidden={!open} aria-label={t.simulate}>
      <strong>{t.simulation}</strong>
      <label>{t.hypothetical} · {label}
        <input type="range" min={displayUnit === "F" ? 97 : 36.1} max={displayUnit === "F" ? 103.5 : 39.7} step="0.1" value={value}
          aria-label={t.hypothetical} aria-valuetext={label}
          onChange={event => setTemperature(convertTemperature(event.target.valueAsNumber, displayUnit, "F"))}/>
      </label>
      <div className="chips">
        {options.map(tag => <label key={tag}>
          <input type="checkbox" checked={symptoms.includes(tag)} onChange={event => {
            setSymptoms(event.target.checked ? [...symptoms, tag] : symptoms.filter(value => value !== tag));
          }}/>{t[tag]}
        </label>)}
      </div>
      <label><input type="checkbox" checked={pattern} onChange={event => setPattern(event.target.checked)}/> {t.history}</label>
      {open && <Alert result={verdict}/>}
      {insights.map(item => <strong key={item.id}>{t.sustained}</strong>)}
      <small>{t.disclaimer}</small>
    </section>
  </>;
}
