import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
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

function loadPrompt(filename: string): string {
  const fullPath = path.join(process.cwd(), "prompts", filename);
  return fs.readFileSync(fullPath, "utf-8");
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
  ai: GoogleGenAI,
  systemPrompt: string,
  userPayload: unknown,
  retries = 2
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: JSON.stringify(userPayload),
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      });
      const raw = response.text ?? "";
      return extractJson<T>(raw);
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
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
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return {
      stage: "input_challenge",
      approved: !objections.some((o) => o.severity === "blocker"),
      capacity_status: capacityStatus,
      code_checks: checks,
      objections,
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = loadPrompt("nuksdaar.md");
    const rateEntry = lookupRateCard(rateCard, input.eventType, input.cityTier);
    const aiRes = await callGeminiJson<NuksdaarOutput>(ai, prompt, {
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
  onRound?: (log: CouncilRoundLog) => Promise<void> | void
): Promise<PlanRecord> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Graceful fallback to clearly labeled Sample plan if no API key is configured
    return buildSamplePlanRecord(input);
  }

  const ai = new GoogleGenAI({ apiKey });
  const sutradharPrompt = loadPrompt("sutradhar.md");
  const karyakartaPrompt = loadPrompt("karyakarta.md");
  const nuksdaarPrompt = loadPrompt("nuksdaar.md");

  const inputChallenge = await runInputChallenge(input, rateCard);
  const rateEntry = lookupRateCard(rateCard, input.eventType, input.cityTier);

  const rounds: CouncilRoundLog[] = [];
  let prevPlan: KaryakartaOutput | null = null;
  let prevReview: NuksdaarOutput | null = null;

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    // 1. Sutradhar (Mastermind) — 1 Gemini call
    const sutradhar: SutradharOutput = await callGeminiJson<SutradharOutput>(
      ai,
      sutradharPrompt,
      {
        round,
        input,
        rateCardEstimate: rateEntry,
        previousPlan: prevPlan,
        previousObjections: prevReview?.objections ?? [],
      }
    );

    // 2. Karyakarta (Workhorse) — 1 Gemini call
    const karyakarta: KaryakartaOutput = await callGeminiJson<KaryakartaOutput>(
      ai,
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

    // 3. Deterministic Code Validators + Nuksdaar AI Risk Review — 1 Gemini call
    const { capacityStatus, checks, objections: codeObjections } = runPlanValidators(
      input,
      karyakarta,
      rateCard
    );

    const aiReview = await callGeminiJson<NuksdaarOutput>(ai, nuksdaarPrompt, {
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
      objections: approved ? mergedObjections.filter((o) => o.severity === "warning") : mergedObjections,
    };

    const diffFromPrev =
      prevPlan && prevReview ? computeRoundDiff(prevPlan, karyakarta, prevReview.objections) : null;

    const log: CouncilRoundLog = {
      round,
      sutradhar,
      karyakarta,
      nuksdaar,
      diffFromPrev,
      timestamp: new Date().toISOString(),
    };

    rounds.push(log);
    if (onRound) await onRound(log);

    prevPlan = karyakarta;
    prevReview = nuksdaar;

    if (approved) break;
  }

  const finalRound = rounds[rounds.length - 1];
  const id = crypto.randomUUID();
  const slug = `${input.eventType.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${id.slice(0, 6)}`;
  const simulation = runResilienceSimulation(id, input, finalRound.karyakarta);

  return {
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
}
