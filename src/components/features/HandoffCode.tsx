import { useLanguage } from "../layout/Language";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { qrLayout, qrMatrix, quietZone } from "../../lib/qr";

export default function HandoffCode({ link }: { link: string }) {
  const { t } = useLanguage();
  const [message, setMessage] = useState("");
  const container = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(0);
  useLayoutEffect(() => {
    const element = container.current!;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const code = useMemo(() => {
    const matrix = qrMatrix(link);
    if (!matrix) return null;
    const path = matrix.map((row, y) => row.map((bit, x) =>
      bit ? "M" + x + " " + y + "h1v1h-1z" : "").join("")).join("");
    return { path, modules: matrix.length };
  }, [link]);

  const { size, pixels } = qrLayout(code?.modules ?? 0, available);
  return <div className="handoffCode" ref={container}>
    <input readOnly aria-label={t.share} value={link} onFocus={e => e.target.select()}/>
    <button className="link" onClick={async () => {
      try {
        await navigator.clipboard.writeText(link);
        setMessage(t.linkCopied);
      } catch {
        setMessage(t.manualCopy);
      }
    }}>{t.copyLink}</button>
    {message && <small role="status">{message}</small>}
    {code && pixels ? <>
      <svg role="img" aria-label={t.qr} shapeRendering="crispEdges"
        width={pixels} height={pixels} viewBox={[-quietZone, -quietZone, size, size].join(" ")}
        style={{ maxWidth: "none" }}>
        <rect x={-quietZone} y={-quietZone} width={size} height={size} fill="#ffffff"/>
        <path d={code.path} fill="#000000"/>
      </svg>
      <small>{t.qrWarning}</small>
    </> : !code ? <p>{t.qrLong}</p> :
      available > 0 && <p>{t.qrSpace}</p>}
  </div>;
}
