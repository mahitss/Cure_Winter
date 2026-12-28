"use client";

import { DisplayUnit, UnitSwitch } from "./DisplayUnit";
import TextScale from "./TextScale";

import { LanguageSwitch } from "./Language";
import { useSyncExternalStore, type ReactNode } from "react";
import Viewer from "../features/Viewer";
import Companion from "./Companion";

function subscribe(refresh: () => void) {
  window.addEventListener("hashchange", refresh);
  return () => window.removeEventListener("hashchange", refresh);
}

// Keep local record loading and daily rollover out of the snapshot lifecycle.
export default function Entry({ brand }: { brand: ReactNode }) {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => null);
  if (hash === null) return <header className="wrap toolbar">{brand}</header>;
  if (!hash) return <Companion brand={brand}/>;
  return <DisplayUnit>
    <header className="wrap toolbar">{brand}<LanguageSwitch/><TextScale/><UnitSwitch/></header>
    <main className="wrap"><Viewer key={hash} hash={hash}/></main>
  </DisplayUnit>;
}
