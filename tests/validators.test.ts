import { describe, expect, it } from "vitest";
import { DEFAULT_RATE_CARD } from "@/lib/rate-card";
import { EventInput, KaryakartaOutput } from "@/lib/types";
import {
  computeRoundDiff,
  runInputValidators,
  runPlanValidators,
  validateEventInputPayload,
} from "@/lib/validators";

const FUTURE_DATE = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10);

const BASE_INPUT: EventInput = {
  eventType: "College Fest",
  date: FUTURE_DATE,
  budgetInr: 150000,
  guests: 200,
  city: "Pune",
  cityTier: "Tier 1",
  setting: "outdoor",
  venueCapacity: 250,
};

const VALID_PLAN: KaryakartaOutput = {
  round: 1,
  schedule: [
    { time: "15:00-16:30", activity: "Stage & Sound Check", owner: "Tech", buffer_mins: 15 },
    { time: "16:45-19:00", activity: "Main Performances", owner: "Cultural", buffer_mins: 15 },
  ],
  budget: {
    currency: "INR",
    total: 145000,
    items: [
      { category: "Venue & Stage", amount: 50000, is_estimate: true, note: "Est." },
      { category: "Catering", amount: 65000, is_estimate: true, note: "Est." },
      { category: "Decor & AV", amount: 15000, is_estimate: true, note: "Est." },
      { category: "Contingency & Buffer", amount: 15000, is_estimate: true, note: "10%" },
    ],
  },
  checklist: [
    { id: "c1", item: "Waterproof shamiana rain backup", category: "Weather", due_before_hrs: 24, critical: true },
    { id: "c2", item: "Silent DG generator power backup", category: "Power", due_before_hrs: 24, critical: true },
    { id: "c3", item: "10 security volunteers & first-aid kit", category: "Safety", due_before_hrs: 12, critical: true },
    { id: "c4", item: "Obtain 10 PM sound NOC permit", category: "Permits", due_before_hrs: 48, critical: true },
  ],
};

describe("runInputValidators", () => {
  it("flags capacity not checked when venueCapacity is omitted", () => {
    const res = runInputValidators(
      { ...BASE_INPUT, venueCapacity: null },
      DEFAULT_RATE_CARD
    );
    expect(res.capacityStatus).toBe("capacity not checked");
    expect(res.checks.find((c) => c.rule === "Venue Capacity")?.detail).toBe(
      "capacity not checked"
    );
  });

  it("blocks when guests exceed venueCapacity", () => {
    const res = runInputValidators(
      { ...BASE_INPUT, guests: 300, venueCapacity: 200 },
      DEFAULT_RATE_CARD
    );
    expect(res.checks.find((c) => c.rule === "Venue Capacity")?.passed).toBe(false);
    expect(res.objections.some((o) => o.severity === "blocker")).toBe(true);
  });

  it("warns when budget is far below rate card baseline", () => {
    const res = runInputValidators(
      { ...BASE_INPUT, budgetInr: 15000 },
      DEFAULT_RATE_CARD
    );
    expect(res.checks.find((c) => c.rule === "Rate Card Sanity")?.passed).toBe(false);
    expect(res.objections.some((o) => o.target === "budget")).toBe(true);
  });
});

describe("runPlanValidators", () => {
  it("passes a valid plan within budget and safety constraints", () => {
    const res = runPlanValidators(BASE_INPUT, VALID_PLAN, DEFAULT_RATE_CARD);
    expect(res.checks.every((c) => c.passed)).toBe(true);
    expect(res.objections).toHaveLength(0);
  });

  it("fails Budget Cap with 0% tolerance when items exceed user budget", () => {
    const overBudget: KaryakartaOutput = {
      ...VALID_PLAN,
      budget: {
        ...VALID_PLAN.budget,
        items: [
          ...VALID_PLAN.budget.items,
          { category: "Extra Lighting", amount: 10000, is_estimate: true, note: "Over" },
        ],
      },
    };
    const res = runPlanValidators(BASE_INPUT, overBudget, DEFAULT_RATE_CARD);
    expect(res.checks.find((c) => c.rule === "Budget Cap")?.passed).toBe(false);
    expect(res.objections.some((o) => o.id === "chk-budget")).toBe(true);
  });

  it("detects overlapping schedule slots", () => {
    const overlapping: KaryakartaOutput = {
      ...VALID_PLAN,
      schedule: [
        { time: "16:00-18:00", activity: "Slot A", owner: "A", buffer_mins: 15 },
        { time: "17:30-19:00", activity: "Slot B", owner: "B", buffer_mins: 15 },
      ],
    };
    const res = runPlanValidators(BASE_INPUT, overlapping, DEFAULT_RATE_CARD);
    expect(res.checks.find((c) => c.rule === "Schedule Integrity")?.passed).toBe(
      false
    );
  });

  it("requires rain backup for outdoor events", () => {
    const noRain: KaryakartaOutput = {
      ...VALID_PLAN,
      checklist: VALID_PLAN.checklist.filter((c) => c.id !== "c1"),
    };
    const res = runPlanValidators(BASE_INPUT, noRain, DEFAULT_RATE_CARD);
    expect(res.checks.find((c) => c.rule === "Checklist Completeness")?.passed).toBe(
      false
    );
  });
});

describe("computeRoundDiff", () => {
  it("computes budget delta and newly added checklist items", () => {
    const prev: KaryakartaOutput = {
      ...VALID_PLAN,
      round: 1,
      checklist: VALID_PLAN.checklist.slice(0, 2),
    };
    const curr: KaryakartaOutput = {
      ...VALID_PLAN,
      round: 2,
      budget: {
        ...VALID_PLAN.budget,
        items: VALID_PLAN.budget.items.slice(0, 3),
      },
    };
    const diff = computeRoundDiff(prev, curr, [
      {
        id: "o1",
        severity: "blocker",
        target: "checklist",
        issue: "Missing safety & permits",
        fix_hint: "Add them",
      },
    ]);
    expect(diff.round).toBe(2);
    expect(diff.budgetDeltaInr).toBe(-15000);
    expect(diff.addedChecklist).toHaveLength(2);
    expect(diff.resolvedObjections).toContain("Missing safety & permits");
  });
});

describe("validateEventInputPayload", () => {
  it("accepts valid event inputs and rejects missing city or low budget", () => {
    expect(validateEventInputPayload(BASE_INPUT)).toBeNull();
    expect(validateEventInputPayload({ ...BASE_INPUT, city: "" })).toContain("City");
    expect(validateEventInputPayload({ ...BASE_INPUT, budgetInr: 100 })).toContain("Budget");
  });
});
