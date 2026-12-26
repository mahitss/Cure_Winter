import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import Home from "../src/app/page";

it("renders the FrostShield identity and non-diagnostic notice without client scripts", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html).toMatch(/<h1[^>]*>FrostShield<\/h1>/);
  expect(html).toContain("Local-first winter oncology &amp; caregiver safety companion");
  const notice = html.match(/<aside\b[^>]*>(.*?)<\/aside>/s)?.[1];
  expect(notice?.replace(/<[^>]+>/g, "")).toBe(
    "Informational only — not a medical diagnosis; contact your oncology team for clinical advice",
  );
});
