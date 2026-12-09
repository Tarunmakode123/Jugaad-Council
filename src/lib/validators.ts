import { estimateBaselineCostInr, formatInr, lookupRateCard } from "./rate-card";
import {
  CodeCheckResult,
  EventInput,
  KaryakartaOutput,
  Objection,
  RateCardEntry,
  RoundDiff,
} from "./types";

function parseMinutes(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

/**
 * Validates raw incoming API event input payloads before running AI agents.
 */
export function validateEventInputPayload(input: unknown): string | null {
  if (!input || typeof input !== "object") {
    return "Missing event input payload.";
  }
  const ev = input as Partial<EventInput>;
  if (!ev.eventType) return "Event type is required.";
  if (!ev.date || Number.isNaN(Date.parse(ev.date))) return "Valid event date is required.";
  if (!ev.city || ev.city.trim().length < 2) return "City name is required.";
  if (typeof ev.budgetInr !== "number" || ev.budgetInr < 1000) {
    return "Budget must be at least ₹1,000.";
  }
  if (typeof ev.guests !== "number" || ev.guests < 1) {
    return "Guest count must be at least 1.";
  }
  return null;
}

/**
 * Runs deterministic pre-planning checks on user inputs against the active INR rate card.
 */
export function runInputValidators(
  input: EventInput,
  rateCard: RateCardEntry[]
): {
  capacityStatus: "checked" | "capacity not checked";
  checks: CodeCheckResult[];
  objections: Objection[];
} {
  const checks: CodeCheckResult[] = [];
  const objections: Objection[] = [];

  const capacityStatus: "checked" | "capacity not checked" =
    input.venueCapacity && input.venueCapacity > 0 ? "checked" : "capacity not checked";

  if (capacityStatus === "checked" && input.venueCapacity) {
    const ok = input.guests <= input.venueCapacity;
    checks.push({
      rule: "Venue Capacity",
      passed: ok,
      detail: ok
        ? `${input.guests} guests <= ${input.venueCapacity} capacity`
        : `${input.guests} guests exceeds venue capacity of ${input.venueCapacity}`,
    });
    if (!ok) {
      objections.push({
        id: "in-cap",
        severity: "blocker",
        target: "input",
        issue: `Guest count (${input.guests}) exceeds venue capacity (${input.venueCapacity}).`,
        fix_hint: `Reduce guests to <= ${input.venueCapacity} or pick a larger venue.`,
      });
    }
  } else {
    checks.push({
      rule: "Venue Capacity",
      passed: true,
      detail: "capacity not checked",
    });
  }

  const entry = lookupRateCard(rateCard, input.eventType, input.cityTier);
  const baseline = estimateBaselineCostInr(input, entry);
  const ratio = input.budgetInr / Math.max(1, baseline);
  const budgetRealistic = ratio >= 0.55;

  checks.push({
    rule: "Rate Card Sanity",
    passed: budgetRealistic,
    detail: budgetRealistic
      ? `Budget ${formatInr(input.budgetInr)} is within range of estimated baseline ${formatInr(baseline)}`
      : `Budget ${formatInr(input.budgetInr)} is far below estimated baseline ${formatInr(baseline)} (${Math.round(ratio * 100)}%)`,
  });

  if (!budgetRealistic) {
    objections.push({
      id: "in-rate",
      severity: "warning",
      target: "budget",
      issue: `Estimated baseline for ${input.guests} guests (${input.eventType}, ${input.cityTier}) is ~${formatInr(baseline)}. Your budget is ${formatInr(input.budgetInr)}.`,
      fix_hint: "Expect lean/DIY catering, student/community venue, or trim guest count.",
    });
  }

  // Date check: warn if < 3 days from today
  const eventDate = new Date(input.date + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const dateViable = !Number.isNaN(diffDays) && diffDays >= 0;

  checks.push({
    rule: "Event Date Validity",
    passed: dateViable,
    detail: dateViable
      ? `${diffDays} day(s) until event`
      : "Event date is in the past or invalid",
  });

  if (!dateViable) {
    objections.push({
      id: "in-date",
      severity: "blocker",
      target: "input",
      issue: "Event date is in the past or invalid.",
      fix_hint: "Choose today or a future date.",
    });
  } else if (diffDays < 3 && input.guests > 80) {
    objections.push({
      id: "in-rush",
      severity: "warning",
      target: "schedule",
      issue: `Only ${diffDays} day(s) lead time for ${input.guests} guests — vendor availability will be tight.`,
      fix_hint: "Lock catering and sound/AV today with 100% advance confirmation.",
    });
  }

  return { capacityStatus, checks, objections };
}

export function runPlanValidators(
  input: EventInput,
  plan: KaryakartaOutput,
  rateCard: RateCardEntry[]
): {
  capacityStatus: "checked" | "capacity not checked";
  checks: CodeCheckResult[];
  objections: Objection[];
} {
  const checks: CodeCheckResult[] = [];
  const objections: Objection[] = [];

  // 1. Budget Cap (0% tolerance)
  const itemSum = plan.budget.items.reduce((acc, it) => acc + (Number(it.amount) || 0), 0);
  const budgetOk = itemSum > 0 && itemSum <= input.budgetInr;
  checks.push({
    rule: "Budget Cap",
    passed: budgetOk,
    detail: budgetOk
      ? `Total ${formatInr(itemSum)} <= ${formatInr(input.budgetInr)} cap`
      : `Total ${formatInr(itemSum)} exceeds user cap of ${formatInr(input.budgetInr)}`,
  });
  if (!budgetOk) {
    objections.push({
      id: "chk-budget",
      severity: "blocker",
      target: "budget",
      issue: `Planned budget (${formatInr(itemSum)}) exceeds user ceiling (${formatInr(input.budgetInr)}).`,
      fix_hint: `Cut ${formatInr(Math.max(0, itemSum - input.budgetInr))} across non-essential categories so total <= ${formatInr(input.budgetInr)}.`,
    });
  }

  // 2. Schedule Integrity
  const parsedSlots: { start: number; end: number; raw: string; buffer: number }[] = [];
  let scheduleSyntaxOk = plan.schedule.length > 0;
  let overlapFound = false;
  let lowBufferFound = false;

  for (const slot of plan.schedule) {
    const parts = slot.time.split("-").map((s) => s.trim());
    if (parts.length !== 2) {
      scheduleSyntaxOk = false;
      continue;
    }
    const start = parseMinutes(parts[0]);
    const end = parseMinutes(parts[1]);
    if (start === null || end === null || start >= end) {
      scheduleSyntaxOk = false;
      continue;
    }
    if ((slot.buffer_mins ?? 0) < 10) {
      lowBufferFound = true;
    }
    parsedSlots.push({ start, end, raw: slot.time, buffer: slot.buffer_mins ?? 0 });
  }

  parsedSlots.sort((a, b) => a.start - b.start);
  for (let i = 1; i < parsedSlots.length; i++) {
    if (parsedSlots[i].start < parsedSlots[i - 1].end) {
      overlapFound = true;
      break;
    }
  }

  const scheduleOk = scheduleSyntaxOk && !overlapFound;
  checks.push({
    rule: "Schedule Integrity",
    passed: scheduleOk,
    detail: !scheduleSyntaxOk
      ? "Invalid or empty HH:MM-HH:MM time slots"
      : overlapFound
        ? "Overlapping time slots detected"
        : `${parsedSlots.length} valid non-overlapping slots`,
  });

  if (!scheduleOk) {
    objections.push({
      id: "chk-sched",
      severity: "blocker",
      target: "schedule",
      issue: overlapFound
        ? "Two or more schedule blocks overlap in time."
        : "Schedule contains invalid HH:MM-HH:MM time ranges.",
      fix_hint: "Ensure sequential 24-hr HH:MM-HH:MM slots with start < end and no overlaps.",
    });
  } else if (lowBufferFound) {
    objections.push({
      id: "chk-buf",
      severity: "warning",
      target: "schedule",
      issue: "Some schedule blocks have < 10 min turnaround buffer.",
      fix_hint: "Add >= 10 min buffer_mins between major transitions.",
    });
  }

  // 3. Venue Capacity
  const capacityStatus: "checked" | "capacity not checked" =
    input.venueCapacity && input.venueCapacity > 0 ? "checked" : "capacity not checked";
  if (capacityStatus === "checked" && input.venueCapacity) {
    const capOk = input.guests <= input.venueCapacity;
    checks.push({
      rule: "Venue Capacity",
      passed: capOk,
      detail: capOk
        ? `${input.guests} <= ${input.venueCapacity} capacity`
        : `${input.guests} guests > ${input.venueCapacity} capacity`,
    });
    if (!capOk) {
      objections.push({
        id: "chk-cap",
        severity: "blocker",
        target: "checklist",
        issue: `Guest count (${input.guests}) exceeds venue capacity (${input.venueCapacity}).`,
        fix_hint: "Add overflow seating/batching or flag venue upgrade.",
      });
    }
  } else {
    checks.push({
      rule: "Venue Capacity",
      passed: true,
      detail: "capacity not checked",
    });
  }

  // 4. Checklist Completeness
  const checklistText = plan.checklist.map((c) => c.item.toLowerCase()).join(" | ");
  const missingChecklist: string[] = [];

  if (input.setting === "outdoor" || input.setting === "mixed") {
    const hasRain = /(rain|weather|tarp|pandal|tent|umbrella|covered|shamiana|backup)/.test(
      checklistText
    );
    if (!hasRain) missingChecklist.push("outdoor rain/weather backup");
  }
  if (input.eventType === "Tech Workshop" || input.eventType === "College Fest") {
    const hasPower = /(power|dg|generator|extension|av|mic|sound|wifi|internet)/.test(
      checklistText
    );
    if (!hasPower) missingChecklist.push("power/AV/internet backup");
  }
  if (input.guests > 100) {
    const hasSafety = /(security|volunteer|first[- ]?aid|medical|crowd|entry|gate)/.test(
      checklistText
    );
    if (!hasSafety) missingChecklist.push("crowd/first-aid/security");
  }

  const checklistOk = plan.checklist.length >= 4 && missingChecklist.length === 0;
  checks.push({
    rule: "Checklist Completeness",
    passed: checklistOk,
    detail: checklistOk
      ? `${plan.checklist.length} items covering mandatory safety/setting checks`
      : `Missing: ${missingChecklist.join(", ") || "minimum 4 checklist items"}`,
  });

  if (!checklistOk) {
    objections.push({
      id: "chk-list",
      severity: "blocker",
      target: "checklist",
      issue: `Checklist missing mandatory items: ${missingChecklist.join(", ") || "too few items"}.`,
      fix_hint: "Add explicit checklist items for weather/power/safety backups.",
    });
  }

  // 5. Rate Card Sanity (Estimates)
  const entry = lookupRateCard(rateCard, input.eventType, input.cityTier);
  const baseline = estimateBaselineCostInr(input, entry);
  const allMarkedEstimate = plan.budget.items.every((i) => i.is_estimate !== false);
  const ratio = itemSum / Math.max(1, baseline);
  const rateSanityOk = allMarkedEstimate && ratio >= 0.4 && ratio <= 2.2;

  checks.push({
    rule: "Rate Card Sanity",
    passed: rateSanityOk,
    detail: `Plan ${formatInr(itemSum)} vs ${input.cityTier} baseline ${formatInr(baseline)} (${Math.round(ratio * 100)}%)`,
  });

  return { capacityStatus, checks, objections };
}

export function computeRoundDiff(
  prev: KaryakartaOutput,
  curr: KaryakartaOutput,
  prevObjections: Objection[]
): RoundDiff {
  const prevTotal = prev.budget.items.reduce((s, i) => s + i.amount, 0);
  const currTotal = curr.budget.items.reduce((s, i) => s + i.amount, 0);

  const prevSched = new Set(prev.schedule.map((s) => `${s.time}: ${s.activity}`));
  const currSched = new Set(curr.schedule.map((s) => `${s.time}: ${s.activity}`));

  const addedSchedule = [...currSched].filter((x) => !prevSched.has(x));
  const removedSchedule = [...prevSched].filter((x) => !currSched.has(x));

  const prevCheck = new Set(prev.checklist.map((c) => c.item));
  const addedChecklist = curr.checklist.map((c) => c.item).filter((x) => !prevCheck.has(x));

  const resolvedObjections = prevObjections.map((o) => o.issue);

  return {
    round: curr.round,
    budgetDeltaInr: currTotal - prevTotal,
    addedSchedule,
    removedSchedule,
    addedChecklist,
    resolvedObjections,
  };
}
