import { describe, expect, it } from "vitest";
import { buildSamplePlanRecord } from "@/lib/sample-plan";

describe("buildSamplePlanRecord", () => {
  it("builds a clearly labeled sample plan with 2 rounds and Round Diff", () => {
    const sample = buildSamplePlanRecord();
    expect(sample.isSample).toBe(true);
    expect(sample.status).toBe("sample");
    expect(sample.rounds).toHaveLength(2);
    expect(sample.rounds[0].nuksdaar.approved).toBe(false);
    expect(sample.rounds[1].nuksdaar.approved).toBe(true);
    expect(sample.rounds[1].diffFromPrev).not.toBeNull();
    expect(sample.simulation.totalTrials).toBe(200);
  });
});
