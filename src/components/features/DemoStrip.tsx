import { useRef, useState } from "react";
import { createSeededState } from "../../lib/storage";
import { createHandoff } from "../../lib/handoffLink";
import type { Care } from "../ui/care";
import Viewer from "./Viewer";
import HandoffCode from "./HandoffCode";

export default function DemoStrip({ state, update }: Care) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [hash, setHash] = useState("");
  const [error, setError] = useState(false);
  const spike = state.logs.some(log => log.id === "demo-spike");

  function select(urgent: boolean) {
    if (!state.seeded) return;
    const { logs, profile } = createSeededState();
    if (urgent) {
      logs[1].temperature = 99.6;
      logs.unshift({
        id: "demo-spike", timestamp: profile.updatedAt, temperature: 101.6,
        symptoms: ["chills"], unit: "F", cycleDay: 8,
      });
    }
    update({ logs, profile: { ...state.profile, ...profile } });
  }

  async function preview() {
    if (!state.seeded) return;
    setError(false);
    try {
      const fragment = await createHandoff(state, true);
      setHash(fragment);
      dialog.current?.showModal();
    } catch {
      setError(true);
    }
  }

  return <section className="demoStrip" aria-label="Demo scenarios">
    <strong>Demo mode</strong>
    <button aria-pressed={!spike} onClick={() => select(false)}>Watch (Default)</button>
    <button aria-pressed={spike} onClick={() => select(true)}>Urgent Spike</button>
    <button className="link" onClick={preview}>Preview Handoff</button>
    {error && <small role="alert">Preview unavailable. Check browser encryption support or try a smaller demo.</small>}
    <dialog ref={dialog} aria-label="Preview Handoff" onClose={() => setHash("")}>
      <button className="link" onClick={() => dialog.current?.close()}>Close preview</button>
      {hash && <>
        <Viewer hash={hash} preview/>
        <HandoffCode link={location.origin + "/" + hash}/>
      </>}
    </dialog>
  </section>;
}
