import { useEffect, useRef, useState } from "react";
import { CloudSun } from "lucide-react";
import { cachedWeather, comfortReminders, weatherSchema } from "../../lib/weather";

const cacheKey = "frostshield_weather_v1";
function readCache() {
  try {
    return cachedWeather.parse(JSON.parse(localStorage.getItem(cacheKey) ?? "null"));
  } catch { return undefined; }
}

export default function Weather() {
  const [weather, setWeather] = useState(readCache);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  async function load(coords?: [number, number]) {
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage("");
    try {
      const [lat, lon] = coords ?? await new Promise<[number, number]>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => resolve([coords.latitude, coords.longitude]), reject, { timeout: 10000 });
      });
      if (controller.signal.aborted) return;
      const query = new URLSearchParams({
        latitude: lat.toFixed(2), longitude: lon.toFixed(2), current: "temperature_2m,relative_humidity_2m",
      });
      const response = await fetch("https://api.open-meteo.com/v1/forecast?" + query, {
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        credentials: "omit", referrerPolicy: "no-referrer",
      });
      if (!response.ok) throw new Error();
      const reading = weatherSchema.parse((await response.json()).current);
      if (controller.signal.aborted) return;
      const next = { ...reading, fetched: new Date().toISOString() };
      setWeather(next);
      try { localStorage.setItem(cacheKey, JSON.stringify(next)); } catch { /* Session only. */ }
    } catch {
      if (!controller.signal.aborted) setMessage("Offline or weather unavailable. Try city coordinates or retry later.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return <section className="panel weather">
    <h3><CloudSun/>Winter comfort</h3>
    {weather && <>
      <strong>{weather.temperature_2m}°C · {weather.relative_humidity_2m}% outdoor humidity</strong>
      <small>Last fetched {new Date(weather.fetched).toLocaleString()} · May be outdated</small>
      {comfortReminders(weather.temperature_2m, weather.relative_humidity_2m).map(tip => <p key={tip}>{tip}</p>)}
    </>}
    <p>Optional. Sends rounded coordinates to <a href="https://open-meteo.com/" rel="noreferrer">Open-Meteo</a>.
      Only the reading and fetch time are saved. Comfort tips do not change alerts.</p>
    <button className="outline" disabled={busy} onClick={() => load()}>Use my location</button>
    <details>
      <summary>Enter city coordinates</summary>
      <form onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void load([Number(data.get("lat")), Number(data.get("lon"))]);
      }}>
        <label>Latitude<input name="lat" type="number" step="any" min="-90" max="90" required/></label>
        <label>Longitude<input name="lon" type="number" step="any" min="-180" max="180" required/></label>
        <button className="outline" disabled={busy}>Check weather</button>
      </form>
    </details>
    <small role="status">{busy ? "Checking weather…" : message}</small>
  </section>;
}
