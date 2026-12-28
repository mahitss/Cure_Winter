import ErGoBag from "./ErGoBag";
import { checklistLabel } from "../../lib/i18n";
import { useLanguage } from "../layout/Language";
import { useState } from "react";
import { ClipboardCheck, Droplets, Plus, ShieldPlus, Snowflake, Trash2, Users, Wind } from "lucide-react";
import { ChecklistItemSchema } from "../../lib/schemas";
import { newId, type Care } from "../ui/care";

const categories = ChecklistItemSchema.shape.category.options;
const icons = {
  hygiene: Droplets, air_quality: Wind, visitors: Users,
  cold_protection: Snowflake, emergency_prep: ShieldPlus,
};

export default function Checklist({ state: { checklist, previousChecklistSummary: previous }, update }: Care) {
  const { t, lang } = useLanguage();
  const [error, setError] = useState(false);
  const done = checklist.filter(item => item.checked).length;
  return <div className="checkGrid">
    <section className="panel checkProgress">
      <h3><ClipboardCheck/>{lang === "hi" ? checklist.length + " में से " + done + " पूरे" : done + " of " + checklist.length + " completed"}</h3>
      <progress value={done} max={checklist.length || 1} aria-label={t.completion}/>
      {previous && <small>{t.previous} ({previous.date}): {previous.completed}/{previous.total} {t.completed}</small>}
    </section>
    <ErGoBag/>
    {categories.map(category => {
      const Icon = icons[category];
      return <fieldset className="panel category" key={category}>
        <legend><Icon size={16}/>{t[category]}</legend>
        {checklist.filter(item => item.category === category).map(item =>
          <div key={item.id} className="task">
            <label><input type="checkbox" checked={item.checked} onChange={() =>
              update({ checklist: checklist.map(row => row === item
                ? { ...row, checked: !row.checked, updatedAt: new Date().toISOString() } : row) })
            }/><span>{checklistLabel(item, t)}</span></label>
            {item.id.startsWith("custom-") && <button className="icon" aria-label={t.del + " " + item.label}
              onClick={() => update({ checklist: checklist.filter(row => row !== item) })}><Trash2/></button>}
          </div>)}
      </fieldset>;
    })}
    <section className="panel customTask">
      <div className="panelHead"><h3><Plus/>{t.custom}</h3></div>
      <form className="pad" onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const parsed = ChecklistItemSchema.safeParse({
          id: "custom-" + newId(), category: data.get("category"), label: data.get("label"),
          checked: false, updatedAt: new Date().toISOString(),
        });
        setError(!parsed.success);
        if (!parsed.success) return;
        update({ checklist: [...checklist, parsed.data] });
        form.reset();
      }}>
        <label>{t.category}<select name="category">
          {categories.map(c => <option key={c} value={c}>{t[c]}</option>)}
        </select></label>
        <label>{t.item}<input name="label" maxLength={120} required/></label>
        {error && <p role="alert">{t.enterItem}</p>}
        <button className="primary"><Plus/>{t.addItem}</button>
      </form>
    </section>
  </div>;
}
