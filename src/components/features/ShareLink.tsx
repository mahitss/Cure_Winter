import HandoffCode from "./HandoffCode";
import { useState } from "react";
import { Link2 } from "lucide-react";
import type { FrostShieldState } from "../../lib/schemas";
import { createHandoff } from "../../lib/handoffLink";

export default function ShareLink({ state }: { state: FrostShieldState }) {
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
      setMessage(error instanceof RangeError ? error.message : "Encryption unavailable. Use a secure browser or print instead.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="sharing">
    <h3><Link2/>Encrypted caregiver link</h3>
    <p>Shares 24 hours of readings, symptoms and saved questions. Log notes are excluded.
      Anyone with the full link has the key. Links can be forwarded or saved in history and cannot be revoked.</p>
    <label><input type="checkbox" checked={anonymous} disabled={busy} onChange={event => {
      setAnonymous(event.target.checked);
      setLink("");
      setMessage("");
    }}/>Anonymize name and phone</label>
    <label className="shiftField">Shift handover (optional) · {shiftNote.length}/200
      <textarea maxLength={200} rows={2} disabled={busy} value={shiftNote}
        placeholder="Checked at 10 PM; warm broth given; next check at 6 AM"
        onChange={event => {
          setShiftNote(event.target.value);
          setLink("");
          setMessage("");
        }}/>
    </label>
    <small>Included only in this snapshot. Review the note and questions for identifying details before sharing.</small>
    <button className="outline" disabled={busy} onClick={generate}>Create encrypted link</button>
    {link && <HandoffCode link={link}/>}
    {message && <p role="status">{message}</p>}
  </section>;
}
