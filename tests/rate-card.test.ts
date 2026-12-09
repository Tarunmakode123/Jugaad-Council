import { describe, expect, it } from "vitest";
import {
  DEFAULT_RATE_CARD,
  estimateBaselineCostInr,
  formatInr,
  inferCityTier,
  lookupRateCard,
} from "@/lib/rate-card";

describe("rate-card helpers", () => {
  it("infers Indian city tiers accurately", () => {
    expect(inferCityTier("Mumbai")).toBe("Tier 1");
    expect(inferCityTier("pune")).toBe("Tier 1");
    expect(inferCityTier("Jaipur")).toBe("Tier 2");
    expect(inferCityTier("Indore")).toBe("Tier 2");
    expect(inferCityTier("Alwar")).toBe("Tier 3");
  });

  it("looks up rate card entries and computes baseline cost", () => {
    const entry = lookupRateCard(DEFAULT_RATE_CARD, "Tech Workshop", "Tier 1");
    expect(entry.eventType).toBe("Tech Workshop");
    expect(entry.cityTier).toBe("Tier 1");

    const est = estimateBaselineCostInr(
      {
        eventType: "Tech Workshop",
        date: "2026-12-25",
        budgetInr: 100000,
        guests: 100,
        city: "Bengaluru",
        cityTier: "Tier 1",
        setting: "indoor",
      },
      entry
    );
    expect(est).toBeGreaterThan(0);
  });

  it("formats INR currency with Indian comma grouping", () => {
    expect(formatInr(150000)).toContain("1,50,000");
  });
});
