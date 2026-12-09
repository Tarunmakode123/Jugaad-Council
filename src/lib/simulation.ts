import { DisruptionCategoryStat, EventInput, KaryakartaOutput, SimulationReport } from "./types";

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface DisruptionSpec {
  category: string;
  label: string;
  weight: number;
  mitigationHint: string;
  checkMitigated: (input: EventInput, plan: KaryakartaOutput, rng: () => number) => boolean;
}

export function runResilienceSimulation(
  planId: string,
  input: EventInput,
  plan: KaryakartaOutput
): SimulationReport {
  const seed = hashSeed(`${planId}|${input.date}|${input.city}|${input.eventType}`);
  const rng = mulberry32(seed);

  const checklistText = plan.checklist.map((c) => c.item.toLowerCase()).join(" | ");
  const totalPlanned = plan.budget.items.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const contingencyItem = plan.budget.items.find((i) =>
    /(contingency|buffer|emergency|reserve|misc)/i.test(i.category)
  );
  const contingencyRatio = contingencyItem ? contingencyItem.amount / Math.max(1, totalPlanned) : 0;
  const avgBuffer =
    plan.schedule.length > 0
      ? plan.schedule.reduce((s, slot) => s + (slot.buffer_mins ?? 0), 0) / plan.schedule.length
      : 0;
  const budgetHeadroom = Math.max(0, input.budgetInr - totalPlanned) / Math.max(1, input.budgetInr);
  const effectiveReserve = contingencyRatio + budgetHeadroom;

  const hasRainBackup = /(rain|weather|tarp|pandal|tent|umbrella|covered|shamiana|indoor backup)/.test(
    checklistText
  );
  const hasPowerBackup = /(power|dg|generator|inverter|ups|battery|extension)/.test(checklistText);
  const hasVendorBackup = /(backup vendor|confirm|advance|tiffin|extra food|buffer|cater)/.test(
    checklistText
  );
  const hasCrowdSecurity = /(security|volunteer|first[- ]?aid|medical|crowd|gate|pass|badge)/.test(
    checklistText
  );
  const hasPermitNoise = /(permit|noc|permission|sound|decibel|police|college|admin)/.test(
    checklistText
  );
  const hasParkingTraffic = /(parking|traffic|shuttle|signage|marshal|valet)/.test(checklistText);

  const specs: DisruptionSpec[] = [
    {
      category: "weather",
      label: "Unexpected Rain / Heatwave",
      weight: input.setting === "outdoor" ? 22 : input.setting === "mixed" ? 14 : 6,
      mitigationHint: "Add waterproof shamiana/tarp or indoor fallback hall to checklist.",
      checkMitigated: (inp, _p, r) =>
        inp.setting === "indoor" ? r() < 0.96 : hasRainBackup && r() < 0.88,
    },
    {
      category: "power_av",
      label: "Power Cut / AV Glitch",
      weight: 16,
      mitigationHint: "Book silent DG/inverter backup and run sound check 90 mins early.",
      checkMitigated: (_inp, _p, r) => (hasPowerBackup ? r() < 0.9 : r() < 0.4),
    },
    {
      category: "vendor_delay",
      label: "Caterer / Vendor 45-min Delay",
      weight: 20,
      mitigationHint: "Keep >= 15 min schedule buffers and confirm vendor arrival 2 hrs prior.",
      checkMitigated: (_inp, _p, r) => {
        const bufferOk = avgBuffer >= 15;
        if (bufferOk && hasVendorBackup) return r() < 0.9;
        if (bufferOk || hasVendorBackup) return r() < 0.65;
        return r() < 0.3;
      },
    },
    {
      category: "guest_surge",
      label: "+15% Unexpected Guests",
      weight: 16,
      mitigationHint: "Maintain >= 10% contingency reserve and capacity headroom.",
      checkMitigated: (inp, _p, r) => {
        const capOk = !inp.venueCapacity || inp.guests * 1.15 <= inp.venueCapacity;
        if (effectiveReserve >= 0.1 && capOk) return r() < 0.88;
        if (effectiveReserve >= 0.05) return r() < 0.55;
        return r() < 0.25;
      },
    },
    {
      category: "price_surge",
      label: "Last-Minute 10% Price Surge",
      weight: 14,
      mitigationHint: "Lock written quotes early and keep >= 10% contingency fund.",
      checkMitigated: (_inp, _p, r) =>
        effectiveReserve >= 0.1 ? r() < 0.92 : effectiveReserve >= 0.05 ? r() < 0.55 : r() < 0.2,
    },
    {
      category: "permits_sound",
      label: "Sound Cutoff / Permit Check",
      weight: 10,
      mitigationHint: "Obtain venue/local NOC & adhere to 10 PM loudspeaker limits.",
      checkMitigated: (_inp, _p, r) => (hasPermitNoise ? r() < 0.9 : r() < 0.45),
    },
    {
      category: "crowd_traffic",
      label: "Gate Bottleneck / Parking Jam",
      weight: 12,
      mitigationHint: "Assign volunteers at entry gate & share parking/metro pin in advance.",
      checkMitigated: (inp, _p, r) => {
        if (inp.guests <= 60) return r() < 0.88;
        return hasCrowdSecurity || hasParkingTraffic ? r() < 0.85 : r() < 0.38;
      },
    },
  ];

  const totalWeight = specs.reduce((s, sp) => s + sp.weight, 0);
  const statsMap = new Map<string, DisruptionCategoryStat>();
  for (const sp of specs) {
    statsMap.set(sp.category, {
      category: sp.category,
      label: sp.label,
      trials: 0,
      failures: 0,
      mitigationHint: sp.mitigationHint,
    });
  }

  let passedTrials = 0;
  const totalTrials = 200;

  for (let i = 0; i < totalTrials; i++) {
    let pick = rng() * totalWeight;
    let chosen = specs[0];
    for (const sp of specs) {
      pick -= sp.weight;
      if (pick <= 0) {
        chosen = sp;
        break;
      }
    }
    const stat = statsMap.get(chosen.category)!;
    stat.trials += 1;
    const survived = chosen.checkMitigated(input, plan, rng);
    if (survived) {
      passedTrials += 1;
    } else {
      stat.failures += 1;
    }
  }

  const allCategories = [...statsMap.values()].sort((a, b) => b.failures - a.failures);
  const topWeakPoints = allCategories.filter((c) => c.failures > 0).slice(0, 3);
  const score = Math.round((passedTrials / totalTrials) * 100);

  return {
    seed,
    totalTrials,
    passedTrials,
    score,
    topWeakPoints,
    allCategories,
  };
}
