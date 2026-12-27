import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";

interface Recognition {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  onend: () => void;
}
type Engine = new () => Recognition;

export default function VoiceEntry({ onText }: { onText: (text: string) => void }) {
  const browser = window as Window & { SpeechRecognition?: Engine; webkitSpeechRecognition?: Engine };
  const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  const active = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => () => {
    const current = active.current;
    active.current = null;
    current?.abort();
  }, []);

  function toggle() {
    if (!Speech) return;
    if (active.current) {
      const current = active.current;
      active.current = null;
      setListening(false);
      current.abort();
      return;
    }
    setError("");
    try {
      const recognition = new Speech();
      active.current = recognition;
      recognition.lang = "en-US";
      recognition.onresult = event => {
        if (active.current !== recognition) return;
        const text = event.results[0]?.[0]?.transcript.trim();
        if (text && text.length <= 500) onText(text);
        else setError("Try a shorter entry or type instead.");
      };
      recognition.onerror = () => {
        if (active.current === recognition) setError("Voice unavailable. Check microphone permission or type instead.");
        recognition.onend();
      };
      recognition.onend = () => {
        if (active.current !== recognition) return;
        active.current = null;
        setListening(false);
      };
      setListening(true);
      recognition.start();
    } catch {
      active.current = null;
      setListening(false);
      setError("Voice unavailable. Type your entry instead.");
    }
  }

  return <>
    <button type="button" className="icon" disabled={!Speech} onClick={toggle}
      aria-label={listening ? "Stop listening" : "Speak entry"}
      title={Speech ? "Speak entry" : "Speech recognition unavailable in this browser"}>
      {listening ? <Square/> : <Mic/>}
    </button>
    <small role="status">{error || (listening ? "Listening… Speak now." : Speech
      ? "Your browser may send audio to its speech service." : "Voice unavailable here. Type instead.")}</small>
  </>;
}
