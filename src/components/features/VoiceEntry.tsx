import { useLanguage } from "../layout/Language";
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
  const { t } = useLanguage();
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
        else setError(t.shorter);
      };
      recognition.onerror = () => {
        if (active.current === recognition) setError(t.micError);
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
      setError(t.voiceError);
    }
  }

  return <>
    <button type="button" className="icon" disabled={!Speech} onClick={toggle}
      aria-label={listening ? t.stop : t.speak}
      title={Speech ? t.speak : t.unsupported}>
      {listening ? <Square/> : <Mic/>}
    </button>
    <small role="status">{error || (listening ? t.listening : Speech
      ? t.voicePrivacy : t.typeInstead)}</small>
  </>;
}
