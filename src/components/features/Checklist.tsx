import { useState } from "react";
import { ClipboardCheck, Plus, Trash2 } from "lucide-react";
import { ChecklistItemSchema } from "../../lib/schemas";
import { label, newId, type Care } from "../ui/care";

const categories = ChecklistItemSchema.shape.category.options;
export default function Checklist({ state: { checklist, previousChecklistSummary: previous }, update }: Care) {
  const [error, setError] = useState(false);
  const done = checklist.filter(item => item.checked).length;
  return <div className="columns">
    <section className="panel">
      <div className="panelHead"><h3><ClipboardCheck/>{done} of {checklist.length} completed</h3></div>
      <div className="pad">
        <progress value={done} max={checklist.length || 1} aria-label="Checklist completion"/>
        {previous && <small>Previous day ({previous.date}): {previous.completed}/{previous.total} completed</small>}
        {categories.map(category => <fieldset key={category}>
          <legend>{label(category)}</legend>
          {checklist.filter(item => item.category === category).map(item =>
            <div key={item.id} className="task">
              <label><input type="checkbox" checked={item.checked} onChange={() =>
                update({ checklist: checklist.map(row => row === item
                  ? { ...row, checked: !row.checked, updatedAt: new Date().toISOString() } : row) })
              }/><span>{item.label}</span></label>
              {item.id.startsWith("custom-") && <button className="icon" aria-label={"Delete " + item.label}
                onClick={() => update({ checklist: checklist.filter(row => row !== item) })}><Trash2/></button>}
            </div>)}
        </fieldset>)}
      </div>
    </section>
    <section className="panel">
      <div className="panelHead"><h3><Plus/>Custom Item</h3></div>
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
        <label>Category<select name="category">
          {categories.map(c => <option key={c} value={c}>{label(c)}</option>)}
        </select></label>
        <label>Item<input name="label" maxLength={120} required/></label>
        {error && <p role="alert">Enter a checklist item.</p>}
        <button className="primary"><Plus/>Add Item</button>
      </form>
    </section>
  </div>;
}
