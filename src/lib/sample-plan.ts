import { runResilienceSimulation } from "./simulation";
import { EventInput, KaryakartaOutput, NuksdaarOutput, PlanRecord, SutradharOutput } from "./types";

export const SAMPLE_EVENT_INPUT: EventInput = {
  eventType: "College Fest",
  date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  budgetInr: 150000,
  guests: 250,
  city: "Pune",
  cityTier: "Tier 1",
  setting: "outdoor",
  venueCapacity: 300,
  notes: "Evening cultural night + indie band + food stalls on college lawn.",
};

export function buildSamplePlanRecord(customInput?: EventInput): PlanRecord {
  const input = customInput ?? SAMPLE_EVENT_INPUT;
  const capStatus: "checked" | "capacity not checked" =
    input.venueCapacity && input.venueCapacity > 0 ? "checked" : "capacity not checked";

  const scale = input.budgetInr / 150000;
  const r1Budget = [
    { category: "Venue & Stage Setup", amount: Math.round(38000 * scale), is_estimate: true, note: "Estimated lawn stage + truss" },
    { category: "Sound, Lights & AV", amount: Math.round(32000 * scale), is_estimate: true, note: "Estimated line-array + stage monitors" },
    { category: "Catering & Refreshments", amount: Math.round(58000 * scale), is_estimate: true, note: `Estimated snacks/dinner for ${input.guests} guests` },
    { category: "Decor & Signage", amount: Math.round(14000 * scale), is_estimate: true, note: "Estimated marigold & fairy lights" },
    { category: "Logistics & Permits", amount: Math.round(12000 * scale), is_estimate: true, note: "Estimated passes & volunteer kits" },
  ];

  // Round 1 deliberately overshoots slightly (154k vs 150k) and misses rain/DG backup so judges see the debate!
  const round1Karyakarta: KaryakartaOutput = {
    round: 1,
    schedule: [
      { time: "15:00-16:30", activity: "Stage & Sound Rigging", owner: "Tech Crew", buffer_mins: 5 },
      { time: "16:30-17:30", activity: "Gate Entry & Wristband Check", owner: "Volunteer Team", buffer_mins: 10 },
      { time: "17:30-19:30", activity: "Student Performances & Open Mic", owner: "Cultural Sec", buffer_mins: 10 },
      { time: "19:30-21:30", activity: "Headliner Indie Band & Dinner", owner: "Fest Head", buffer_mins: 15 },
    ],
    budget: {
      currency: "INR",
      total: r1Budget.reduce((s, i) => s + i.amount, 0),
      items: r1Budget,
    },
    checklist: [
      { id: "c1", item: "Finalize stage & sound vendor", category: "AV", due_before_hrs: 72, critical: true },
      { id: "c2", item: "Print QR entry passes", category: "Entry", due_before_hrs: 24, critical: false },
      { id: "c3", item: "Confirm food stall menu", category: "Catering", due_before_hrs: 48, critical: true },
    ],
  };

  const r1Sutradhar: SutradharOutput = {
    tasks: [
      { id: "t1", title: "Lock stage, sound & lighting vendor", priority: "P0", owner: "Production Lead", deadline_offset_hrs: 72 },
      { id: "t2", title: "Finalize catering per-plate deal", priority: "P0", owner: "Hospitality Lead", deadline_offset_hrs: 48 },
      { id: "t3", title: "Arrange college NOC & 10 PM sound permit", priority: "P0", owner: "Admin Liaison", deadline_offset_hrs: 48 },
      { id: "t4", title: "Recruit 12 gate & backstage volunteers", priority: "P1", owner: "Volunteer Head", deadline_offset_hrs: 24 },
    ],
    timeline_anchors: [
      { phase: "Rigging & Sound Check", start: "15:00", end: "16:30" },
      { phase: "Doors Open", start: "16:30", end: "17:30" },
      { phase: "Main Performances", start: "17:30", end: "21:30" },
    ],
    brief_to_workhorse: `Stay strictly under ₹${input.budgetInr.toLocaleString("en-IN")} and cover ${input.guests} guests.`,
  };

  const r1Nuksdaar: NuksdaarOutput = {
    stage: "plan_review",
    approved: false,
    capacity_status: capStatus,
    code_checks: [
      { rule: "Budget Cap", passed: false, detail: `Total exceeds user cap of ₹${input.budgetInr.toLocaleString("en-IN")}` },
      { rule: "Schedule Integrity", passed: true, detail: "4 valid non-overlapping slots" },
      { rule: "Venue Capacity", passed: true, detail: capStatus === "checked" ? `${input.guests} <= ${input.venueCapacity}` : "capacity not checked" },
      { rule: "Checklist Completeness", passed: false, detail: "Missing outdoor rain backup, DG power backup, and first-aid/security" },
    ],
    objections: [
      {
        id: "o1",
        severity: "blocker",
        target: "budget",
        issue: "Draft budget overshoots user ceiling and has 0% contingency reserve.",
        fix_hint: "Trim decor/stage by 15% and carve out a 10% Contingency & Buffer line.",
      },
      {
        id: "o2",
        severity: "blocker",
        target: "checklist",
        issue: "Outdoor lawn event has no rain/shamiana backup, no silent DG power backup, and no first-aid/security.",
        fix_hint: "Add waterproof canopy/tarp, DG generator, and 10+ security/first-aid volunteers.",
      },
    ],
  };

  const r2Budget = [
    { category: "Venue & Stage Setup", amount: Math.round(30000 * scale), is_estimate: true, note: "Estimated modular stage + waterproof canopy" },
    { category: "Sound, Lights & DG Backup", amount: Math.round(30000 * scale), is_estimate: true, note: "Estimated PA system + silent 30kVA DG set" },
    { category: "Catering & Refreshments", amount: Math.round(52000 * scale), is_estimate: true, note: `Estimated @ ₹208/guest bulk combo for ${input.guests}` },
    { category: "Decor & Signage", amount: Math.round(10000 * scale), is_estimate: true, note: "Estimated marigold drapes + directional boards" },
    { category: "Permits, Security & First-Aid", amount: Math.round(10000 * scale), is_estimate: true, note: "Estimated NOC, barricades & medical kit" },
    { category: "Contingency & Buffer (12%)", amount: Math.max(0, input.budgetInr - Math.round(132000 * scale)), is_estimate: true, note: "Estimated emergency reserve" },
  ];

  const round2Karyakarta: KaryakartaOutput = {
    round: 2,
    schedule: [
      { time: "14:30-16:00", activity: "Stage, Canopy & Sound Check", owner: "Tech Crew", buffer_mins: 15 },
      { time: "16:15-17:15", activity: "Gate Entry, Wristbands & Stall Setup", owner: "Volunteer Team", buffer_mins: 15 },
      { time: "17:30-19:15", activity: "Student Performances & Open Mic", owner: "Cultural Sec", buffer_mins: 15 },
      { time: "19:30-21:30", activity: "Headliner Indie Band & Dinner", owner: "Fest Head", buffer_mins: 15 },
      { time: "21:30-22:00", activity: "10 PM Sound Cutoff & Safe Dispersal", owner: "Security Lead", buffer_mins: 15 },
    ],
    budget: {
      currency: "INR",
      total: r2Budget.reduce((s, i) => s + i.amount, 0),
      items: r2Budget,
    },
    checklist: [
      { id: "c1", item: "Book silent DG generator & power extension backup", category: "Power", due_before_hrs: 48, critical: true },
      { id: "c2", item: "Arrange waterproof shamiana / tarpaulin rain backup", category: "Weather", due_before_hrs: 48, critical: true },
      { id: "c3", item: "Confirm caterer arrival 2 hrs early + 10% buffer plates", category: "Catering", due_before_hrs: 24, critical: true },
      { id: "c4", item: "Deploy 12 security/crowd volunteers + first-aid kit at gate", category: "Safety", due_before_hrs: 12, critical: true },
      { id: "c5", item: "Obtain college NOC & 10 PM sound permit", category: "Permits", due_before_hrs: 48, critical: true },
      { id: "c6", item: "Mark parking & entry signage", category: "Logistics", due_before_hrs: 12, critical: false },
    ],
  };

  const r2Sutradhar: SutradharOutput = {
    ...r1Sutradhar,
    brief_to_workhorse: "Cut stage/decor costs to fit under budget, add 12% contingency, add DG + rain + security checklist items, and add 15-min buffers.",
  };

  const r2Nuksdaar: NuksdaarOutput = {
    stage: "plan_review",
    approved: true,
    capacity_status: capStatus,
    code_checks: [
      { rule: "Budget Cap", passed: true, detail: `Total <= ₹${input.budgetInr.toLocaleString("en-IN")} cap` },
      { rule: "Schedule Integrity", passed: true, detail: "5 valid non-overlapping slots with 15m buffers" },
      { rule: "Venue Capacity", passed: true, detail: capStatus === "checked" ? `${input.guests} <= ${input.venueCapacity}` : "capacity not checked" },
      { rule: "Checklist Completeness", passed: true, detail: "6 items covering weather, power, safety, permits" },
      { rule: "Rate Card Sanity", passed: true, detail: "All items marked as estimates within tier range" },
    ],
    objections: [],
  };

  const id = `sample-${Date.now().toString(36)}`;
  const simulation = runResilienceSimulation(id, input, round2Karyakarta);

  return {
    id,
    slug: "sample-pune-fest",
    status: "sample",
    isSample: true,
    capacityStatus: capStatus,
    input,
    inputChallenge: {
      stage: "input_challenge",
      approved: true,
      capacity_status: capStatus,
      code_checks: [
        { rule: "Venue Capacity", passed: true, detail: capStatus === "checked" ? `${input.guests} <= ${input.venueCapacity}` : "capacity not checked" },
        { rule: "Rate Card Sanity", passed: true, detail: "Budget realistic for Tier 1 college fest" },
      ],
      objections: [],
    },
    rounds: [
      {
        round: 1,
        sutradhar: r1Sutradhar,
        karyakarta: round1Karyakarta,
        nuksdaar: r1Nuksdaar,
        diffFromPrev: null,
        timestamp: new Date(Date.now() - 4000).toISOString(),
      },
      {
        round: 2,
        sutradhar: r2Sutradhar,
        karyakarta: round2Karyakarta,
        nuksdaar: r2Nuksdaar,
        diffFromPrev: {
          round: 2,
          budgetDeltaInr: round2Karyakarta.budget.total - round1Karyakarta.budget.total,
          addedSchedule: ["21:30-22:00: 10 PM Sound Cutoff & Safe Dispersal"],
          removedSchedule: [],
          addedChecklist: [
            "Book silent DG generator & power extension backup",
            "Arrange waterproof shamiana / tarpaulin rain backup",
            "Deploy 12 security/crowd volunteers + first-aid kit at gate",
            "Obtain college NOC & 10 PM sound permit",
          ],
          resolvedObjections: r1Nuksdaar.objections.map((o) => o.issue),
        },
        timestamp: new Date().toISOString(),
      },
    ],
    finalPlan: round2Karyakarta,
    finalReview: r2Nuksdaar,
    simulation,
    createdAt: new Date().toISOString(),
  };
}
