import { describe, expect, it } from "vitest";
import { runResilienceSimulation } from "@/lib/simulation";
import { EventInput, KaryakartaOutput } from "@/lib/types";

const INPUT: EventInput = {
  eventType: "College Fest",
  date: "2026-12-25",
  budgetInr: 150000,
  guests: 200,
  city: "Pune",
  cityTier: "Tier 1",
  setting: "outdoor",
  venueCapacity: 250,
};

const HARDENED_PLAN: KaryakartaOutput = {
  round: 2,
  schedule: [
    { time: "15:00-17:00", activity: "Setup & Sound", owner: "Tech", buffer_mins: 15 },
    { time: "17:15-20:30", activity: "Main Fest", owner: "Head", buffer_mins: 15 },
  ],
  budget: {
    currency: "INR",
    total: 150000,
    items: [
      { category: "Venue", amount: 40000, is_estimate: true, note: "Est." },
      { category: "Catering", amount: 70000, is_estimate: true, note: "Est." },
      { category: "AV & Decor", amount: 20000, is_estimate: true, note: "Est." },
      { category: "Contingency & Buffer", amount: 20000, is_estimate: true, note: "13%" },
    ],
  },
  checklist: [
    { id: "1", item: "Waterproof shamiana rain backup", category: "Weather", due_before_hrs: 24, critical: true },
    { id: "2", item: "Silent DG generator power backup", category: "Power", due_before_hrs: 24, critical: true },
    { id: "3", item: "Confirm caterer arrival & extra buffer plates", category: "Catering", due_before_hrs: 24, critical: true },
    { id: "4", item: "Security volunteers & first-aid kit at gate", category: "Safety", due_before_hrs: 12, critical: true },
    { id: "5", item: "10 PM sound permit & college NOC", category: "Permits", due_before_hrs: 48, critical: true },
    { id: "6", item: "Parking & traffic marshals", category: "Logistics", due_before_hrs: 12, critical: false },
  ],
};

const FRAGILE_PLAN: KaryakartaOutput = {
  round: 1,
  schedule: [
    { time: "17:00-20:00", activity: "Main Fest", owner: "Head", buffer_mins: 0 },
  ],
  budget: {
    currency: "INR",
    total: 150000,
    items: [
      { category: "Venue & Catering", amount: 150000, is_estimate: true, note: "No reserve" },
    ],
  },
  checklist: [
    { id: "1", item: "Print posters", category: "Marketing", due_before_hrs: 24, critical: false },
  ],
};

describe("runResilienceSimulation", () => {
  it("runs 200 deterministic seeded trials", () => {
    const r1 = runResilienceSimulation("plan-123", INPUT, HARDENED_PLAN);
    const r2 = runResilienceSimulation("plan-123", INPUT, HARDENED_PLAN);

    expect(r1.totalTrials).toBe(200);
    expect(r1.seed).toBe(r2.seed);
    expect(r1.score).toBe(r2.score);
    expect(r1.passedTrials).toBe(r2.passedTrials);
    expect(r1.topWeakPoints.length).toBeLessThanOrEqual(3);
  });

  it("scores a hardened plan higher than a fragile plan with no backups", () => {
    const hardened = runResilienceSimulation("plan-xyz", INPUT, HARDENED_PLAN);
    const fragile = runResilienceSimulation("plan-xyz", INPUT, FRAGILE_PLAN);
    expect(hardened.score).toBeGreaterThan(fragile.score);
  });
});
