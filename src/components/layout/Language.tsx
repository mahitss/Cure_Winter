"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { dictionary, languageKey, type Language } from "../../lib/i18n";

const Context = createContext<{ lang: Language; choose: (lang: Language) => void }>({
  lang: "en", choose: () => {},
});

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("language-saved", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("language-saved", refresh);
  };
}

function read(): Language {
  try { return localStorage.getItem(languageKey) === "hi" ? "hi" : "en"; }
  catch { return "en"; }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const saved = useSyncExternalStore(subscribe, read, (): Language => "en");
  const [temporary, setTemporary] = useState<Language>();
  const lang = temporary ?? saved;
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  function choose(next: Language) {
    try {
      localStorage.setItem(languageKey, next);
      setTemporary(undefined);
      window.dispatchEvent(new Event("language-saved"));
    } catch { setTemporary(next); }
  }
  return <Context.Provider value={{ lang, choose }}>{children}</Context.Provider>;
}

export function useLanguage() {
  const { lang, choose } = useContext(Context);
  return { lang, choose, t: dictionary[lang] };
}

export function LanguageSwitch() {
  const { lang, choose } = useLanguage();
  return <div className="language" role="group" aria-label="Language / भाषा">
    <button lang="en" aria-pressed={lang === "en"} onClick={() => choose("en")}>EN</button>
    <button lang="hi" aria-pressed={lang === "hi"} onClick={() => choose("hi")}>हिन्दी</button>
  </div>;
}

export function Disclaimer() {
  return <span>{useLanguage().t.disclaimer}</span>;
}
