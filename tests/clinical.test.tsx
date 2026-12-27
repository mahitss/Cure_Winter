import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import Summary from "../src/components/features/Summary";
import Alert from "../src/components/ui/Alert";
import { createSeededState } from "../src/lib/storage";
import { evaluateTriage } from "../src/lib/triage";

it("frames an empty window without declaring the patient safe", () => {
  const html = renderToStaticMarkup(<Alert result={evaluateTriage([])} />);
  expect(html).toContain("No configured alerts in the last 24h");
  expect(html).toContain("cannot rule out illness");
  expect(html).not.toMatch(/\b(safe|healthy)\b/i);
});

it("labels sample summaries, converts units and excludes completed tasks and private notes", () => {
  const state = createSeededState();
  state.profile.tempUnitPreference = "C";
  const html = renderToStaticMarkup(<Summary state={state} date="Test date" now={Date.parse(state.updatedAt)} logs={state.logs}
    alert={evaluateTriage(state.logs)} recent={state.logs}/>);
  expect(html).toContain("Demo Data");
  expect(html).toContain("37.6°C");
  expect(html).toContain("Check the air filter");
  expect(html).not.toContain("Refill the hand soap");
  expect(html).not.toContain("Resting after the trip home");
  expect(html).toContain("Questions for Your Oncologist");
});

it("displays urgent reasons and guidance on a personal summary", () => {
  const state = createSeededState();
  state.seeded = false;
  state.logs = [{ ...state.logs[0], symptoms: ["confusion"], temperature: 100.4 }];
  const html = renderToStaticMarkup(<Summary state={state} date="Test date" now={Date.parse(state.updatedAt)} logs={state.logs}
    alert={evaluateTriage(state.logs)} recent={state.logs}/>);
  expect(html).not.toContain("Demo Data");
  expect(html).toContain("Reported symptom: confusion");
  expect(html).toContain("100.4°F");
  expect(html).toContain("emergency services");
});
