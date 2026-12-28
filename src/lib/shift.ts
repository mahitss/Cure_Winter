import type { LogEntry } from "./schemas";
import { evaluateTriage } from "./triage";

const hour = 3600000;
export function shiftPeriod(time: number) {
  const h = new Date(time).getHours();
  return h < 6 ? 3 : h < 12 ? 0 : h < 18 ? 1 : 2;
}

export function shiftTimeline(logs: readonly LogEntry[], end: number) {
  const start = end - 24 * hour;
  const position = (time: number) => (time - start) / (24 * hour) * 100;
  const points = logs.flatMap(entry => {
    const time = Date.parse(entry.timestamp);
    if (entry.temperature === undefined || !(time >= start && time <= end)) return [];
    return [{ time, x: position(time), period: shiftPeriod(time), entry,
      level: evaluateTriage([entry], 24, time).level }];
  }).sort((a,b) => a.time - b.time);
  const bounds = [start, ...points.map(p => p.time), end];
  const gaps = bounds.slice(1).flatMap((stop, i) => stop - bounds[i] > 8 * hour ?
    [{ x: position(bounds[i]), width: position(stop) - position(bounds[i]) }] : []);
  const markers = [];
  const cursor = new Date(start);
  cursor.setMinutes(0, 0, 0);
  for (let time = cursor.getTime() + hour; time < end; time += hour) {
    if (new Date(time).getHours() % 6 === 0) markers.push(position(time));
  }
  return { points, gaps, markers };
}
