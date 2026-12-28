import { expect, it } from "vitest";
import { convertDelta, convertTemperature, displayTemperatures, rangesFor } from "./units";
import { parseBag, toggleItem } from "./goBag";

it("rounds display readings and keeps threshold labels consistent", () => {
  expect(convertTemperature(99.7,"F","C")).toBe(37.6);
  expect(convertTemperature(37.5,"C","F")).toBe(99.5);
  expect(convertTemperature(38,"C","F")).toBe(100.4);
  expect(displayTemperatures("100.4°F and 99.5°F","C")).toBe("38.0°C and 37.5°C");
  expect(rangesFor("C")).toMatchObject({ watch:"37.5–37.9°C", urgent:"≥38.0°C" });
  expect(rangesFor("F").fever).toBe("100.4°F / 38.0°C");
});

it("converts differences without adding a temperature offset", () => {
  expect(convertDelta(.8,"F","C")).toBe(.4);
  expect(convertDelta(-.5,"C","F")).toBe(-.9);
  expect(convertDelta(0,"C","F")).toBe(0);
});

it("ignores malformed, unknown and repeated bag entries", () => {
  for (const value of [null, "{", "true", "{}"]) expect(parseBag(value)).toEqual([]);
  const before = parseBag('["mask","mask","other",23]');
  expect(before).toEqual(["mask"]);
  const next = toggleItem(before, "contact");
  expect(toggleItem(next, "mask")).toEqual(["contact"]);
  expect(before).toEqual(["mask"]);
});
