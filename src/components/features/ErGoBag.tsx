import { useEffect, useState } from "react";
import { bagKey, items, parseBag, toggleItem, type BagItem } from "../../lib/goBag";
import { useLanguage } from "../layout/Language";

function read() {
  try { return parseBag(localStorage.getItem(bagKey)); }
  catch { return []; }
}

export default function ErGoBag() {
  const hi = useLanguage().lang === "hi";
  const [packed, setPacked] = useState(read);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    function sync(event: Event) {
      if (event instanceof StorageEvent && event.key !== bagKey && event.key !== null) return;
      setPacked(read());
      setFailed(false);
    }
    window.addEventListener("storage", sync);
    window.addEventListener("bag-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("bag-updated", sync);
    };
  }, []);
  function toggle(key: BagItem) {
    const next = toggleItem(packed, key);
    setPacked(next);
    try {
      localStorage.setItem(bagKey, JSON.stringify(next));
      window.dispatchEvent(new Event("bag-updated"));
    } catch { setFailed(true); }
  }
  return <details className="goBag">
    <summary>{hi ? "आपातकालीन बैग" : "ER Go-Bag"} · {packed.length}/{items.length}</summary>
    <p>{hi ? "बैग तैयार करने के लिए मदद लेने में देरी न करें।" : "Do not delay getting help to pack."}</p>
    {items.map(([key, en, hindi]) => <label key={key}>
      <input type="checkbox" checked={packed.includes(key)} onChange={() => toggle(key)}/>
      {hi ? hindi : en}
    </label>)}
    {failed && <small role="status">{hi ? "बदलाव सहेजे नहीं गए।" : "Changes could not be saved."}</small>}
  </details>;
}
