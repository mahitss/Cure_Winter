import { z } from "zod";

export const weatherSchema = z.object({
  temperature_2m: z.number().min(-100).max(70),
  relative_humidity_2m: z.number().min(0).max(100),
});
export const cachedWeather = weatherSchema.extend({ fetched: z.iso.datetime() });

export function comfortReminders(celsius: number, humidity: number) {
  const tips: string[] = [];
  if (celsius <= 10) tips.push("Cold outdoors. Pack gloves and a scarf for comfort.");
  if (humidity <= 35) tips.push("Dry outdoors. Check indoor humidity before using a humidifier.");
  return tips;
}
