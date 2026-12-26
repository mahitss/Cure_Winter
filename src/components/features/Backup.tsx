import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { FrostShieldState } from "../../lib/schemas";
import { BACKUP_LIMIT, exportBackup, importBackup } from "../../lib/storage";

export default function Backup({ state, restore }: {
  state: FrostShieldState; restore: (next: FrostShieldState) => boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<FrostShieldState>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function download() {
    setMessage("");
    setError("");
    try {
      const blob = exportBackup(state);
      const anchor = document.createElement("a");
      const today = new Date();
      const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
      anchor.download = "frostshield-backup-" + localDate.toISOString().slice(0, 10) + ".json";
      anchor.href = URL.createObjectURL(blob);
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
      if (blob.size > BACKUP_LIMIT) setMessage("Export exceeds 1 MB and cannot be reimported.");
    } catch {
      setError("Could not export the current record.");
    }
  }

  async function read(file: File) {
    setBusy(true);
    setMessage("");
    setError("");
    setPending(undefined);
    try {
      if (!/\.json$/i.test(file.name)) throw new Error("Choose a .json file.");
      setPending(await importBackup(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not import this file.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="backup">
    <h4>Local backup</h4>
    <p>JSON backups are unencrypted. Keep them private. Import limit: 1 MB.</p>
    <div className="actions">
      <button className="link" onClick={download}><Download/>Export Backup</button>
      <button className="link" disabled={busy} onClick={() => input.current?.click()}><Upload/>Import Backup</button>
      <input hidden type="file" accept=".json,application/json" aria-label="Choose backup" ref={input}
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void read(file);
        }}/>
    </div>
    {pending && <div className="confirm">
      <span>Replace your record with {pending.seeded ? "demo data" : "a personal backup"} containing {pending.logs.length} log entries? This cannot be undone.</span>
      <button onClick={() => setPending(undefined)}>Cancel</button>
      <button className="danger" onClick={() => {
        if (!restore(pending)) return setError("Could not save backup. Your previous record is unchanged.");
        setPending(undefined);
        setError("");
        setMessage("Backup imported.");
      }}>Confirm Import</button>
    </div>}
    {error && <p role="alert">{error}</p>}
    <span role="status">{busy ? "Checking backup…" : message}</span>
  </div>;
}
