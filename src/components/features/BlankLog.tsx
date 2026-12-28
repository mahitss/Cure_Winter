import { useState } from "react";
import { flushSync } from "react-dom";
import { useLanguage } from "../layout/Language";
import { useUnit } from "../layout/DisplayUnit";
import { rangesFor } from "../../lib/units";

export default function BlankLog({ cycle }: { cycle?: number }) {
  const { t, lang } = useLanguage();
  const unit = useUnit();
  const hi = lang === "hi";
  const [printing, setPrinting] = useState(false);
  const columns = hi ? ["तारीख", "समय", "तापमान °F/°C", "लक्षण", "देखभाल के कदम", "नोट्स"]
    : ["Date", "Time", "Temp °F/°C", "Symptoms", "Comfort actions", "Notes"];

  function print() {
    // Commit the print-only table before the browser snapshots the document.
    flushSync(() => setPrinting(true));
    window.addEventListener("afterprint", () => setPrinting(false), { once: true });
    window.print();
  }

  return <>
    <button className="outline paperTrigger" onClick={print}>
      {hi ? "खाली लॉग शीट प्रिंट करें" : "Print Blank Log Sheet"}
    </button>
    {printing && <section className="blankLog" data-print="">
      <h2>FrostShield · {hi ? "तापमान और लक्षण" : "Temperature and symptom log"}</h2>
      <p><strong>{t.cycle} · {cycle ?? "________"}</strong></p>
      <p><strong>{rangesFor(unit).fever}</strong> · {hi
        ? "कीमोथेरेपी के दौरान इस तापमान पर या इससे ऊपर तुरंत अपनी कैंसर देखभाल टीम को फ़ोन करें।"
        : "During chemotherapy, call your oncology team immediately at or above this temperature."}</p>
      <p>{hi ? "हर तापमान के साथ °F या °C लिखें।" : "Write °F or °C beside each reading."}</p>
      <table>
        <thead><tr>{columns.map(title => <th scope="col" key={title}>{title}</th>)}</tr></thead>
        <tbody>{Array.from({ length: 12 }, (_, i) =>
          <tr key={i}>{columns.map(title => <td key={title}/>)}</tr>)}</tbody>
      </table>
      <p>{t.disclaimer}</p>
    </section>}
  </>;
}
