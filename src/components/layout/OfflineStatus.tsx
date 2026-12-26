"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

export default function OfflineStatus() {
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const requested = useRef(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const workers = navigator.serviceWorker;
    const listeners = new AbortController();
    const { signal } = listeners;
    let controlled = Boolean(workers.controller);

    function checkUpdate() {
      const worker = registration.current?.waiting;
      if (worker && workers.controller) setReady(true);
    }

    function watchInstall() {
      registration.current?.installing?.addEventListener("statechange", checkUpdate, { signal });
      checkUpdate();
    }

    workers.addEventListener("controllerchange", () => {
      // Never reload on first install or interrupt a draft in another tab.
      if (requested.current) {
        window.location.reload();
      } else if (controlled) {
        setReady(true);
      }
      controlled = true;
    }, { signal });

    workers.register("/sw.js", { updateViaCache: "none" }).then(reg => {
      if (signal.aborted) return;
      registration.current = reg;
      reg.addEventListener("updatefound", watchInstall, { signal });
      watchInstall();
      return workers.ready;
    }).then(() => {
      if (!signal.aborted) setMessage("Available offline on this device");
    }).catch(() => {
      if (!signal.aborted) setMessage("Offline setup unavailable. Reopen online to retry.");
    });

    return () => listeners.abort();
  }, []);

  function refresh() {
    const waiting = registration.current?.waiting;
    if (!waiting) {
      window.location.reload();
      return;
    }
    requested.current = true;
    waiting.postMessage({ type: "FROSTSHIELD_ACTIVATE" });
  }

  return <div className="offlineStatus" role="status">
    {ready ? <button className="outline" onClick={refresh}>
      <RefreshCw/>Update ready — Refresh
    </button> : message}
  </div>;
}
