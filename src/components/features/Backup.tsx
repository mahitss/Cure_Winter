import { backupError } from "../../lib/i18n";
import { useLanguage } from "../layout/Language";
import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { FrostShieldState } from "../../lib/schemas";
import { BACKUP_LIMIT, exportBackup, importBackup } from "../../lib/storage";
import { downloadFile } from "../ui/download";

export default function Backup({ state, restore }: {
  state: FrostShieldState; restore: (next: FrostShieldState) => boolean;
}) {
  const { t, lang } = useLanguage();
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
      downloadFile(blob, "backup");
      if (blob.size > BACKUP_LIMIT) setMessage(t.backupSize);
    } catch {
      setError(t.exportError);
    }
  }

  async function read(file: File) {
    setBusy(true);
    setMessage("");
    setError("");
    setPending(undefined);
    try {
      if (!/\.json$/i.test(file.name)) throw new Error(t.json);
      setPending(await importBackup(file));
    } catch (reason) {
      setError(reason instanceof Error ? backupError(reason.message, t) : t.importError);
    } finally {
      setBusy(false);
    }
  }

  return <div className="backup">
    <h4>{t.backup}</h4>
    <p>{t.privacy}</p>
    <div className="actions">
      <button className="link" onClick={download}><Download/>{t.exportBackup}</button>
      <button className="link" disabled={busy} onClick={() => input.current?.click()}><Upload/>{t.importBackup}</button>
      <input hidden type="file" accept=".json,application/json" aria-label={t.chooseBackup} ref={input}
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void read(file);
        }}/>
    </div>
    {pending && <div className="confirm">
      <span>{lang === "hi" ? <>{pending.logs.length} प्रविष्टियों वाले {pending.seeded ? "डेमो डेटा" : "निजी बैकअप"} से वर्तमान रिकॉर्ड बदलें? यह बदलाव वापस नहीं लिया जा सकता।</> : <>Replace your record with {pending.seeded ? "demo data" : "a personal backup"} containing {pending.logs.length} log entries? This cannot be undone.</>}</span>
      <button onClick={() => setPending(undefined)}>{t.cancel}</button>
      <button className="danger" onClick={() => {
        if (!restore(pending)) return setError(t.saveError);
        setPending(undefined);
        setError("");
        setMessage(t.imported);
      }}>{t.confirmImport}</button>
    </div>}
    {error && <p role="alert">{error}</p>}
    <span role="status">{busy ? t.checking : message}</span>
  </div>;
}
