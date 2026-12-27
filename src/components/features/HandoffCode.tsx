import { useMemo, useState } from "react";
import { qrMatrix } from "../../lib/qr";

export default function HandoffCode({ link }: { link: string }) {
  const [message, setMessage] = useState("");
  const code = useMemo(() => {
    const matrix = qrMatrix(link);
    if (!matrix) return null;
    // Include the four-module quiet zone inside the white SVG.
    const path = matrix.map((row, y) => row.map((bit, x) =>
      bit ? "M" + x + " " + y + "h1v1h-1z" : "").join("")).join("");
    return { path, size: matrix.length + 8 };
  }, [link]);

  return <div className="handoffCode">
    <input readOnly aria-label="Encrypted caregiver link" value={link} onFocus={e => e.target.select()}/>
    <button className="link" onClick={async () => {
      try {
        await navigator.clipboard.writeText(link);
        setMessage("Link copied");
      } catch {
        setMessage("Select and copy the link manually.");
      }
    }}>Copy link</button>
    {message && <small role="status">{message}</small>}
    {code ? <>
      <svg role="img" aria-label="Encrypted handoff QR code" shapeRendering="crispEdges"
        width={code.size * 4} height={code.size * 4} viewBox={[-4, -4, code.size, code.size].join(" ")}>
        <rect x="-4" y="-4" width={code.size} height={code.size} fill="white"/>
        <path d={code.path} fill="black"/>
      </svg>
      <small>Anyone who scans this code can read the snapshot. Share privately.</small>
    </> : <p>Link too long for QR — use Copy Link</p>}
  </div>;
}
