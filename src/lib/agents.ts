import fs from "node:fs";
import path from "node:path";
import {
  generateGeminiWithFailover,
  getGeminiApiKeys,
} from "./gemini-client";
import { lookupRateCard } from "./rate-card";
import { buildSamplePlanRecord } from "./sample-plan";
import { runResilienceSimulation } from "./simulation";
import {
  CouncilRoundLog,
  EventInput,
  KaryakartaOutput,
  NuksdaarOutput,
  PlanRecord,
  RateCardEntry,
  SutradharOutput,
} from "./types";
import { computeRoundDiff, runInputValidators, runPlanValidators } from "./validators";

const MAX_ROUNDS = 3;
const MODEL_NAME = "gemini-2.5-flash";

export type CouncilStreamEvent =
  | { type: "stage"; stage: "input_challenge" | "sutradhar" | "karyakarta" | "validators" | "nuksdaar" | "approval"; status: "working" | "completed" | "needs_revision" | "failed"; round: number; detail?: string }
  | { type: "challenge"; payload: NuksdaarOutput }
  | { type: "sutradhar"; round: number; payload: SutradharOutput }
  | { type: "karyakarta"; round: number; payload: KaryakartaOutput }
  | { type: "round"; payload: CouncilRoundLog }
  | { type: "complete"; payload: PlanRecord }
  | { type: "error"; message: string };

function loadPrompt(filename: string, language?: EventInput["language"]): string {
  const fullPath = path.join(process.cwd(), "prompts", filename);
  const base = fs.readFileSync(fullPath, "utf-8");
  if (language === "hinglish") {
    return `${base}\n\n## Language Preference\nKeep all JSON keys in English, but write human-readable text values (briefs, activities, notes, checklist items, issues, fix hints) in natural Indian Hinglish (Hindi + English in Latin script).`;
  }
  if (language === "hi") {
    return `${base}\n\n## Language Preference\nKeep all JSON keys in English, but write human-readable text values (briefs, activities, notes, checklist items, issues, fix hints) in clear Hindi (Devanagari script).`;
  }
  return base;
}

function extractJson<T>(text: string): T {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

async function callGeminiJson<T>(
  systemPrompt: string,
  userPayload: unknown,
  retries = 1
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const raw = await generateGeminiWithFailover({
        model: MODEL_NAME,
        contents: JSON.stringify(userPayload),
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.4,
          thinkingConfig: { thinkingBudget: 0 },
        },
      });
      return extractJson<T>(raw);
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

export async function runInputChallenge(
  input: EventInput,
  rateCard: RateCardEntry[]
): Promise<NuksdaarOutput> {
  const { capacityStatus, checks, objections } = runInputValidators(input, rateCard);
  if (getGeminiApiKeys().length === 0) {
    return {
      stage: "input_challenge",
      approved: !objections.some((o) => o.severity === "blocker"),
      capacity_status: capacityStatus,
      code_checks: checks,
      objections,
    };
  }

  try {
    const prompt = loadPrompt("nuksdaar.md", input.language);
    const rateEntry = lookupRateCard(rateCard, input.eventType, input.cityTier);
    const aiRes = await callGeminiJson<NuksdaarOutput>(prompt, {
      mode: "input_challenge",
      input,
      rateCardEstimate: rateEntry,
      deterministicChecks: checks,
      deterministicObjections: objections,
    });

    const mergedObjections = [...objections];
    for (const o of aiRes.objections ?? []) {
      if (!mergedObjections.some((m) => m.issue === o.issue)) {
        mergedObjections.push(o);
      }
    }

    const hasBlocker =
      checks.some((c) => !c.passed) ||
      mergedObjections.some((o) => o.severity === "blocker");

    return {
      stage: "input_challenge",
      approved: !hasBlocker && aiRes.approved !== false,
      capacity_status: capacityStatus,
      code_checks: checks,
      objections: mergedObjections,
    };
  } catch {
    return {
      stage: "input_challenge",
      approved: !objections.some((o) => o.severity === "blocker"),
      capacity_status: capacityStatus,
      code_checks: checks,
      objections,
    };
  }
}

export async function runCouncilLoop(
  input: EventInput,
  rateCard: RateCardEntry[],
  onProgress?: (event: CouncilStreamEvent) => Promise<void> | void
): Promise<PlanRecord> {
  const emit = async (event: CouncilStreamEvent) => {
    if (onProgress) await onProgress(event);
  };

  if (getGeminiApiKeys().length === 0) {
    await emit({ type: "stage", stage: "input_challenge", status: "working", round: 1 });
    const sample = buildSamplePlanRecord(input);
    await emit({ type: "challenge", payload: sample.inputChallenge });
    await emit({ type: "stage", stage: "input_challenge", status: "completed", round: 1 });
    for (const r of sample.rounds) {
      await emit({ type: "round", payload: r });
    }
    await emit({ type: "stage", stage: "approval", status: "completed", round: sample.rounds.length });
    await emit({ type: "complete", payload: sample });
    return sample;
  }

  const sutradharPrompt = loadPrompt("sutradhar.md", input.language);
  const karyakartaPrompt = loadPrompt("karyakarta.md", input.language);
  const nuksdaarPrompt = loadPrompt("nuksdaar.md", input.language);

  await emit({ type: "stage", stage: "input_challenge", status: "working", round: 1 });
  const inputChallenge = await runInputChallenge(input, rateCard);
  await emit({ type: "challenge", payload: inputChallenge });
  await emit({
    type: "stage",
    stage: "input_challenge",
    status: inputChallenge.approved ? "completed" : "needs_revision",
    round: 1,
  });

  const rateEntry = lookupRateCard(rateCard, input.eventType, input.cityTier);

  const rounds: CouncilRoundLog[] = [];
  let prevPlan: KaryakartaOutput | null = null;
  let prevReview: NuksdaarOutput | null = null;

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    await emit({ type: "stage", stage: "sutradhar", status: "working", round });
    const sutradhar: SutradharOutput = await callGeminiJson<SutradharOutput>(
      sutradharPrompt,
      {
        round,
        input,
        rateCardEstimate: rateEntry,
        previousPlan: prevPlan,
        previousObjections: prevReview?.objections ?? [],
      }
    );
    await emit({ type: "sutradhar", round, payload: sutradhar });
    await emit({ type: "stage", stage: "sutradhar", status: "completed", round });

    await emit({ type: "stage", stage: "karyakarta", status: "working", round });
    const karyakarta: KaryakartaOutput = await callGeminiJson<KaryakartaOutput>(
      karyakartaPrompt,
      {
        round,
        input,
        rateCardEstimate: rateEntry,
        sutradharBrief: sutradhar,
        previousPlan: prevPlan,
        objectionsToFix: prevReview?.objections ?? [],
      }
    );

    karyakarta.round = round;
    karyakarta.budget.currency = "INR";
    karyakarta.budget.items = (karyakarta.budget.items ?? []).map((item) => ({
      ...item,
      amount: Math.max(0, Math.round(Number(item.amount) || 0)),
      is_estimate: true,
    }));
    karyakarta.budget.total = karyakarta.budget.items.reduce((s, i) => s + i.amount, 0);
    await emit({ type: "karyakarta", round, payload: karyakarta });
    await emit({ type: "stage", stage: "karyakarta", status: "completed", round });

    await emit({ type: "stage", stage: "validators", status: "working", round });
    const { capacityStatus, checks, objections: codeObjections } = runPlanValidators(
      input,
      karyakarta,
      rateCard
    );
    await emit({
      type: "stage",
      stage: "validators",
      status: checks.some((c) => !c.passed) ? "needs_revision" : "completed",
      round,
    });

    await emit({ type: "stage", stage: "nuksdaar", status: "working", round });
    const aiReview = await callGeminiJson<NuksdaarOutput>(nuksdaarPrompt, {
      mode: "plan_review",
      round,
      input,
      rateCardEstimate: rateEntry,
      code_checks: checks,
      code_objections: codeObjections,
      plan: karyakarta,
    });

    const mergedObjections = [...codeObjections];
    for (const o of aiReview.objections ?? []) {
      if (!mergedObjections.some((m) => m.issue === o.issue)) {
        mergedObjections.push(o);
      }
    }

    const anyCodeFailed = checks.some((c) => !c.passed);
    const anyBlocker = mergedObjections.some((o) => o.severity === "blocker");
    const approved = !anyCodeFailed && !anyBlocker && aiReview.approved !== false;

    const nuksdaar: NuksdaarOutput = {
      stage: "plan_review",
      approved,
      capacity_status: capacityStatus,
      code_checks: checks,
      objections: approved
        ? mergedObjections.filter((o) => o.severity === "warning")
        : mergedObjections,
    };

    await emit({
      type: "stage",
      stage: "nuksdaar",
      status: approved ? "completed" : "needs_revision",
      round,
    });

    const diffFromPrev =
      prevPlan && prevReview
        ? computeRoundDiff(prevPlan, karyakarta, prevReview.objections)
        : null;

    const log: CouncilRoundLog = {
      round,
      sutradhar,
      karyakarta,
      nuksdaar,
      diffFromPrev,
      timestamp: new Date().toISOString(),
    };

    rounds.push(log);
    await emit({ type: "round", payload: log });

    prevPlan = karyakarta;
    prevReview = nuksdaar;

    if (approved) break;
  }

  const finalRound = rounds[rounds.length - 1];
  const id = crypto.randomUUID();
  const slug = `${input.eventType.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${id.slice(0, 6)}`;
  const simulation = runResilienceSimulation(id, input, finalRound.karyakarta);

  const record: PlanRecord = {
    id,
    slug,
    status: finalRound.nuksdaar.approved ? "approved" : "not_approved",
    isSample: false,
    capacityStatus: finalRound.nuksdaar.capacity_status,
    input,
    inputChallenge,
    rounds,
    finalPlan: finalRound.karyakarta,
    finalReview: finalRound.nuksdaar,
    simulation,
    createdAt: new Date().toISOString(),
  };

  await emit({
    type: "stage",
    stage: "approval",
    status: record.status === "approved" ? "completed" : "needs_revision",
    round: rounds.length,
  });
  await emit({ type: "complete", payload: record });

  return record;
}
