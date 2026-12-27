import { useState } from "react";
import { Link2 } from "lucide-react";
import type { FrostShieldState } from "../../lib/schemas";
import { createHandoff } from "../../lib/handoffLink";

export default function ShareLink({ state }: { state: FrostShieldState }) {
  const [anonymous, setAnonymous] = useState(true);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function generate() {
    setBusy(true);
    setMessage("");
    setLink("");
    try {
      setLink(location.origin + "/" + await createHandoff(state, anonymous));
    } catch (error) {
      setMessage(error instanceof RangeError ? error.message : "Encryption unavailable. Use a secure browser or print instead.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="sharing">
    <h3><Link2/>Encrypted caregiver link</h3>
    <p>Shares 24 hours of readings, symptoms and saved questions. Notes are excluded.
      Anyone with the full link has the key. Links can be forwarded or saved in history and cannot be revoked.</p>
    <label><input type="checkbox" checked={anonymous} disabled={busy} onChange={event => {
      setAnonymous(event.target.checked);
      setLink("");
      setMessage("");
    }}/>Anonymize name and phone</label>
    <small>Review questions for personal details before sharing.</small>
    <button className="outline" disabled={busy} onClick={generate}>Create encrypted link</button>
    {link && <>
      <input readOnly aria-label="Encrypted caregiver link" value={link} onFocus={e => e.target.select()}/>
      <button className="link" onClick={async () => {
        try {
          await navigator.clipboard.writeText(link);
          setMessage("Link copied");
        } catch {
          setMessage("Select and copy the link manually.");
        }
      }}>Copy link</button>
    </>}
    {message && <p role="status">{message}</p>}
  </section>;
}
