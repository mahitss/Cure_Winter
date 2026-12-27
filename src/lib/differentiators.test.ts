import { expect, it } from "vitest";
import { createHandoff, openHandoff } from "./handoffLink";
import { createSeededState } from "./storage";
import { comfortReminders } from "./weather";

it("round trips a fresh AES-GCM snapshot, excludes notes and defaults to the requested privacy choice", async () => {
  const state = createSeededState();
  state.profile.patientFirstName = "Taylor";
  state.profile.oncologyTeamPhone = "+12025550144";
  state.questions = ["Call Taylor at +12025550144?"];
  const hash = await createHandoff(state, true);
  expect(hash).toMatch(/^#snapshot=[\w-]{16}\.[\w-]+&k=[\w-]{43}$/);
  expect(await createHandoff(state, true)).not.toEqual(hash);
  const shared = await openHandoff(hash);
  expect(shared.logs).toHaveLength(3);
  expect(shared.logs[0].notes).toBeUndefined();
  expect(JSON.stringify(shared)).not.toMatch(/Taylor|12025550144/);
  expect(await openHandoff(await createHandoff(state, false))).toMatchObject({
    name: "Taylor", phone: "+12025550144", questions: state.questions,
  });
});

it("rejects altered ciphertext, malformed and oversized links", async () => {
  const state = createSeededState();
  const hash = await createHandoff(state, true);
  const index = hash.indexOf(".") + 1;
  await expect(openHandoff(hash.slice(0, index) + (hash[index] === "A" ? "B" : "A") + hash.slice(index + 1))).rejects.toThrow();
  await expect(openHandoff("#snapshot=bad")).rejects.toThrow();
  await expect(openHandoff("#snapshot=" + "A".repeat(8000))).rejects.toThrow(RangeError);
  state.questions = Array(20).fill("雪".repeat(200));
  await expect(createHandoff(state, true)).rejects.toThrow(RangeError);
});

it("applies independent, inclusive outdoor comfort boundaries", () => {
  expect(comfortReminders(10, 35)).toHaveLength(2);
  expect(comfortReminders(10.1, 36)).toEqual([]);
  expect(comfortReminders(0, 80)[0]).toContain("gloves");
  expect(comfortReminders(15, 35)[0]).toContain("humidity");
});
