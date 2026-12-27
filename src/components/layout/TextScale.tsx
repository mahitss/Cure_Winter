import { useEffect, useState } from "react";
import { useLanguage } from "./Language";

const key = "frostshield_scale_v1";

function readScale() {
  try { return localStorage.getItem(key) === "large"; }
  catch { return false; }
}

// Mounted only in the client-side header, after the initial hydration shell.
export default function TextScale() {
  const { t } = useLanguage();
  const [large, setLarge] = useState(readScale);
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-large", large);
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) setLarge(readScale());
    }
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("storage", sync);
      root.removeAttribute("data-large");
    };
  }, [large]);

  return <div className="language scale" role="group" aria-label={t.textSize}>
    {[false, true].map(value => <button key={String(value)}
      aria-pressed={large === value} title={value ? t.largeText : t.standardText}
      onClick={() => {
        setLarge(value);
        try { localStorage.setItem(key, value ? "large" : "standard"); }
        catch { /* Keep the preference for this session. */ }
      }}>{value ? "A+" : "A"}</button>)}
  </div>;
}
