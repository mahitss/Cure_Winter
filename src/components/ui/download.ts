import { localDate } from "../../lib/visit";

export function downloadFile(blob: Blob, type: "logs" | "backup") {
  const anchor = document.createElement("a");
  const extension = type === "logs" ? "csv" : "json";
  anchor.download = `frostshield-${type}-${localDate(new Date())}.${extension}`;
  anchor.href = URL.createObjectURL(blob);
  try {
    anchor.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
  }
}
