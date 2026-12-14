import { expect, it } from "vitest";
import en from "../messages/en.json";
import my from "../messages/my.json";
it("provides matching messages and three distinct examples per locale", () => {
  expect(Object.keys(my).sort()).toEqual(Object.keys(en).sort());
  for (const t of [en, my]) {
    expect(new Set([t.result, t.report, t.video]).size).toBe(3);
    expect(Object.values(t).every((s) => s.trim())).toBe(true);
    expect(t.role).toContain("AI");
  }
});
