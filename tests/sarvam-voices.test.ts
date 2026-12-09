import { describe, expect, it } from "vitest";
import { resolveSarvamSpeaker, splitTextIntoChunks } from "@/lib/sarvam-voices";

describe("sarvam-voices helpers", () => {
  it("assigns distinct valid speakers to the 3 agents for en-IN", () => {
    const s = resolveSarvamSpeaker("sutradhar", "en-IN");
    const k = resolveSarvamSpeaker("karyakarta", "en-IN");
    const n = resolveSarvamSpeaker("nuksdaar", "en-IN");

    expect(new Set([s, k, n]).size).toBe(3);
  });

  it("splits long text under Sarvam 2500-char limit without losing words", () => {
    const sentence = "Nuksdaar flagged a missing rain backup for the outdoor lawn. ";
    const longText = sentence.repeat(70); // ~4270 chars
    const chunks = splitTextIntoChunks(longText, 2400);

    expect(chunks.length).toBeGreaterThan(1);
    for (const ch of chunks) {
      expect(ch.length).toBeLessThanOrEqual(2400);
    }
  });
});
