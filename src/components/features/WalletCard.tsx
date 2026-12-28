"use client";
import { useUnit } from "../layout/DisplayUnit";

import { rangesFor } from "../../lib/units";
import { useState } from "react";
import { createHandoff } from "../../lib/handoffLink";
import { qrLayout, qrMatrix, quietZone } from "../../lib/qr";
import type { FrostShieldState } from "../../lib/schemas";
import { useLanguage } from "../layout/Language";

function drawCode(ctx: CanvasRenderingContext2D, url: string) {
  const matrix = qrMatrix(url);
  if (!matrix) throw new RangeError();
  const { size, pixels } = qrLayout(matrix.length, 420);
  const step = pixels / size;
  const left = 840 - Math.floor(pixels / 2);
  const top = 350 - Math.floor(pixels / 2);
  ctx.fillStyle = "#000";
  matrix.forEach((row, y) => row.forEach((dark, x) => {
    if (dark) ctx.fillRect(left + (quietZone + x) * step, top + (quietZone + y) * step, step, step);
  }));
}

export default function WalletCard({ state }: { state: FrostShieldState }) {
  const displayUnit = useUnit();
  const { lang, t } = useLanguage();
  const hi = lang === "hi";
  const phone = state.profile.oncologyTeamPhone;
  const [included, setIncluded] = useState<string>();
  const [qr, setQr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function download() {
    setBusy(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 680;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error();
      const ink = "#10263b";
      const width = qr ? 565 : 980;
      function line(value: string, y: number, size: number, color = ink, max = width) {
        if (!ctx) return;
        ctx.fillStyle = color;
        ctx.font = "bold " + size + "px 'Segoe UI', 'Nirmala UI', sans-serif";
        ctx.fillText(value, 48, y, max);
      }
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 1080, 680);
      ctx.fillStyle = ink;
      ctx.fillRect(0, 0, 1080, 112);
      line("FrostShield", 73, 48, "#fff");
      if (state.seeded) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffdf91";
        ctx.font = "bold 32px sans-serif";
        ctx.fillText(t.sample, 1028, 68, 600);
        ctx.textAlign = "left";
      }
      line(hi ? "सर्दियों में कैंसर देखभाल कार्ड" : "Winter Oncology Care Card", 180, 39);
      line(rangesFor(displayUnit).fever, 283, 68, "#991b1b");
      line(hi ? "कीमो के दौरान इस तापमान या इससे ऊपर" : "During chemo, at or above this temperature", 339, 28);
      line(hi ? "तुरंत कैंसर देखभाल टीम को फ़ोन करें" : "Call your oncology team immediately", 389, 32, "#991b1b");
      line(t.cycle + "   " + (state.profile.cycleDay ?? t.unset), 480, 38);
      if (phone && included === phone) line(t.phone + "   " + phone, 544, 34);
      if (qr) {
        const hash = await createHandoff({ ...state, questions: [] }, true);
        drawCode(ctx, location.origin + "/" + hash);
      }
      ctx.fillStyle = "#edf5f6";
      ctx.fillRect(0, 592, 1080, 88);
      line(t.disclaimer, 646, 26, ink, 980);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "FrostShield-wallet.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setError(qr ? (hi ? "QR नहीं बना। QR हटाकर फिर कोशिश करें।" : "Export failed. Try again without QR.")
        : (hi ? "कार्ड नहीं बना।" : "Could not export the card."));
    } finally {
      setBusy(false);
    }
  }
  return <details className="wallet">
    <summary>{hi ? "आपातकालीन वॉलेट कार्ड" : "Emergency wallet card"}</summary>
    {phone && <label><input type="checkbox" checked={included === phone}
      onChange={e => setIncluded(e.target.checked ? phone : undefined)}/>{t.phone} · {phone}</label>}
    <label><input type="checkbox" checked={qr} onChange={e => setQr(e.target.checked)}/>
      {hi ? "एन्क्रिप्टेड हैंडऑफ़ QR जोड़ें" : "Include encrypted handoff QR"}</label>
    {qr && <p>{hi ? "कार्ड देखने वाला कोई भी व्यक्ति QR से पिछले 24 घंटे के लक्षण और रीडिंग पढ़ सकता है।" :
      "Anyone who sees this card can scan the QR to read the last 24 hours of symptoms and readings."}</p>}
    <button className="outline" disabled={busy} onClick={download}>{hi ? "PNG डाउनलोड करें" : "Download PNG"}</button>
    {error && <p role="alert">{error}</p>}
  </details>;
}
