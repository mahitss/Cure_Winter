import { useLanguage } from "../layout/Language";
import HandoffCode from "./HandoffCode";
import { useState } from "react";
import { Link2 } from "lucide-react";
import type { FrostShieldState } from "../../lib/schemas";
import { createHandoff } from "../../lib/handoffLink";

export default function ShareLink({ state }: { state: FrostShieldState }) {
  const { t } = useLanguage();
  const [shiftNote, setShiftNote] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function generate() {
    setBusy(true);
    setMessage("");
    setLink("");
    try {
      setLink(location.origin + "/" + await createHandoff(state, anonymous, Date.now(), shiftNote));
    } catch (error) {
      setMessage(error instanceof RangeError ? t.largeLink : t.encryptionError);
    } finally {
      setBusy(false);
    }
  }

  return <section className="sharing">
    <h3><Link2/>{t.share}</h3>
    <p>{t.sharing}</p>
    <label><input type="checkbox" checked={anonymous} disabled={busy} onChange={event => {
      setAnonymous(event.target.checked);
      setLink("");
      setMessage("");
    }}/>{t.anonymousShare}</label>
    <label className="shiftField">{t.shift} · {shiftNote.length}/200
      <textarea maxLength={200} rows={2} disabled={busy} value={shiftNote}
        placeholder={t.shiftExample}
        onChange={event => {
          setShiftNote(event.target.value);
          setLink("");
          setMessage("");
        }}/>
    </label>
    <small>{t.privateNote}</small>
    <button className="outline" disabled={busy} onClick={generate}>{t.createLink}</button>
    {link && <HandoffCode link={link}/>}
    {message && <p role="status">{message}</p>}
  </section>;
}
