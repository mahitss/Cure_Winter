import { useRef, useState } from "react";
import { useLanguage } from "../layout/Language";

export default function ThresholdGuide() {
  const { lang, t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const hi = lang === "hi";
  const title = hi ? "ये सीमाएँ क्यों?" : "Why these thresholds?";
  return <div className="thresholdGuide">
    <button className="link" aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current?.showModal(); }}>{title}</button>
    <dialog onClose={() => setOpen(false)} ref={dialog} className="quickCheck" aria-label={title}>
      {open && <div className="checkSteps">
        <div className="panelHead"><h3>{title}</h3>
          <button className="outline" onClick={() => dialog.current?.close()}>{t.closeCard}</button></div>
        <p>{hi ? "ये FrostShield के तापमान संकेत हैं। लक्षणों से कम तापमान पर भी अलर्ट बढ़ सकता है।" :
          "These are FrostShield’s temperature bands. Symptoms can raise the alert even at a lower temperature."}</p>
        <strong>{t.urgent} · ≥100.4°F / ≥38.0°C</strong>
        <p>{hi ? "कीमोथेरेपी के दौरान बुखार संक्रमण का एकमात्र संकेत हो सकता है। इस तापमान पर या इससे ऊपर तुरंत अपनी कैंसर देखभाल टीम को फ़ोन करें।" :
          "During chemotherapy, fever may be the only sign of infection. At or above this threshold, call your oncology team immediately."}</p>
        <strong>{t.watch} · 99.5–100.3°F / 37.5–37.9°C</strong>
        <p>{hi ? "यह ऐप का शुरुआती संकेत है। अपनी देखभाल योजना का पालन करें और टीम से सलाह लें।" :
          "This is an early prompt in the app. Follow your care plan and contact your team for advice."}</p>
        <strong>{t.normal} · &lt;99.5°F / &lt;37.5°C</strong>
        <p>{hi ? "कम तापमान से बीमारी की संभावना ख़ारिज नहीं होती। अस्वस्थ महसूस होने पर टीम से संपर्क करें।" :
          "A lower reading cannot rule out illness. Contact your team if you feel unwell."}</p>
        <p>{hi ? "इलाज से नसों पर असर पड़ने पर ठंड अधिक महसूस हो सकती है। सर्दियों में फ़्लू और आरएसवी भी फैलते हैं।" :
          "Treatment-related nerve changes can increase sensitivity to cold. Respiratory viruses such as flu and RSV circulate in winter."}</p>
        <small>{t.disclaimer}</small>
        <a href="https://www.cdc.gov/cancer-preventing-infections/patients/fever.html" target="_blank" rel="noreferrer">
          {hi ? "सीडीसी · कीमोथेरेपी और बुखार (अंग्रेज़ी)" : "CDC · Fever during chemotherapy"}</a>
      </div>}
    </dialog>
  </div>;
}
