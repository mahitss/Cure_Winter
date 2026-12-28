import { useUnit } from "../layout/DisplayUnit";
import { useState } from "react";
import { callScript, type CheckAnswers } from "../../lib/callScript";
import type { FrostShieldState } from "../../lib/schemas";
import { useLanguage } from "../layout/Language";

export default function CallScript({ state, now, check }: {
  state: FrostShieldState; now: number; check?: CheckAnswers;
}) {
  const displayUnit = useUnit();
  const { lang, t } = useLanguage();
  const text = callScript(state, now, lang, check, displayUnit);
  const [result, setResult] = useState<{ text: string; copied: boolean }>();
  const current = result?.text === text ? result : undefined;
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ text, copied: true });
    } catch {
      setResult({ text, copied: false });
    }
  }
  return <div className="callScript">
    <button type="button" className="outline" onClick={copy}>
      {lang === "hi" ? "कॉल की स्क्रिप्ट कॉपी करें" : "Copy Call Script"}
    </button>
    <span role="status">{current?.copied && t.copied}</span>
    {current && !current.copied && <label>{t.clipboardFallback}
      <textarea readOnly rows={7} value={text} onFocus={e => e.currentTarget.select()}/>
    </label>}
  </div>;
}
