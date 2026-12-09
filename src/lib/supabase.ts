import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { PlanRecord } from "./types";

const globalForStore = globalThis as unknown as {
  __jugaadMemoryPlans?: Map<string, PlanRecord>;
};

const memoryPlans =
  globalForStore.__jugaadMemoryPlans ?? new Map<string, PlanRecord>();
globalForStore.__jugaadMemoryPlans = memoryPlans;

export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function savePlanRecord(plan: PlanRecord): Promise<void> {
  memoryPlans.set(plan.id, plan);
  memoryPlans.set(plan.slug, plan);

  const sb = getSupabaseClient();
  if (!sb) return;

  try {
    await sb.from("plans").upsert({
      id: plan.id,
      slug: plan.slug,
      status: plan.status,
      is_sample: plan.isSample,
      capacity_status: plan.capacityStatus,
      input: plan.input,
      input_challenge: plan.inputChallenge,
      rounds: plan.rounds,
      final_plan: plan.finalPlan,
      final_review: plan.finalReview,
      simulation: plan.simulation,
      created_at: plan.createdAt,
    });
  } catch {
    // Non-fatal: in-memory fallback remains available
  }
}

export async function getPlanRecord(idOrSlug: string): Promise<PlanRecord | null> {
  const mem = memoryPlans.get(idOrSlug);
  if (mem) return mem;

  const sb = getSupabaseClient();
  if (!sb) return null;

  try {
    const safeId = idOrSlug.replace(/[^a-zA-Z0-9_-]/g, "");
    if (!safeId) return null;
    const { data } = await sb
      .from("plans")
      .select("*")
      .or(`id.eq.${safeId},slug.eq.${safeId}`)
      .limit(1)
      .maybeSingle();

    if (!data) return null;
    return {
      id: data.id,
      slug: data.slug,
      status: data.status,
      isSample: data.is_sample,
      capacityStatus: data.capacity_status,
      input: data.input,
      inputChallenge: data.input_challenge,
      rounds: data.rounds,
      finalPlan: data.final_plan,
      finalReview: data.final_review,
      simulation: data.simulation,
      createdAt: data.created_at,
    };
  } catch {
    return null;
  }
}
