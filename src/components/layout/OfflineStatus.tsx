"use client";

import { useEffect, useState } from "react";

export default function OfflineStatus() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then(() => setMessage("Available offline on this device"))
      .catch(() => setMessage("Offline setup unavailable. Reopen online to retry."));
  }, []);
  return <p className="offlineStatus" role="status">{message}</p>;
}
