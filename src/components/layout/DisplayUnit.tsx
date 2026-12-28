import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { TemperatureUnit } from "../../lib/schemas";
import { unitKey } from "../../lib/units";
import { useLanguage } from "./Language";

function readUnit() {
  try {
    const stored = localStorage.getItem(unitKey);
    if (stored === "F" || stored === "C") return stored;
  } catch { /* Use the profile preference when storage is blocked. */ }
}

const Context = createContext<{ unit?: TemperatureUnit; choose: (unit: TemperatureUnit) => void }>({
  choose: () => {},
});

export function DisplayUnit({ fallback = "F", children }: { fallback?: TemperatureUnit; children: ReactNode }) {
  const [chosen, setChosen] = useState<TemperatureUnit | undefined>(readUnit);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === unitKey || event.key === null) setChosen(readUnit());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function choose(unit: TemperatureUnit) {
    setChosen(unit);
    try { localStorage.setItem(unitKey, unit); }
    catch { /* Keep the display selection for this session. */ }
  }
  return <Context.Provider value={{ unit: chosen ?? fallback, choose }}>{children}</Context.Provider>;
}

export function useUnit(fallback: TemperatureUnit = "F") {
  return useContext(Context).unit ?? fallback;
}

export function UnitSwitch() {
  const { lang } = useLanguage();
  const { unit, choose } = useContext(Context);
  return <div className="language units" role="group" aria-label={lang === "hi" ? "तापमान की प्रदर्शन इकाई" : "Display temperature"}>
    {(["F","C"] as const).map(value => <button key={value} aria-pressed={unit === value}
      onClick={() => choose(value)}>°{value}</button>)}
  </div>;
}
