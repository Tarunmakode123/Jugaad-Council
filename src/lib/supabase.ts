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
  } catch (err) {
    console.warn("Supabase savePlanRecord failed, using in-memory fallback:", err instanceof Error ? err.message : "unknown");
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

export interface PlanSummaryItem {
  id: string;
  slug: string;
  status: PlanRecord["status"];
  isSample: boolean;
  eventType: string;
  city: string;
  budgetInr: number;
  guests: number;
  score: number;
  createdAt: string;
}

export async function listRecentPlans(limit = 12): Promise<{
  plans: PlanSummaryItem[];
  source: "supabase" | "memory";
}> {
  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data, error } = await sb
        .from("plans")
        .select("id, slug, status, is_sample, input, simulation, created_at")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (!error && Array.isArray(data)) {
        return {
          source: "supabase",
          plans: data.map((row) => ({
            id: row.id as string,
            slug: row.slug as string,
            status: row.status as PlanRecord["status"],
            isSample: Boolean(row.is_sample),
            eventType: (row.input as { eventType?: string })?.eventType ?? "Event",
            city: (row.input as { city?: string })?.city ?? "",
            budgetInr: (row.input as { budgetInr?: number })?.budgetInr ?? 0,
            guests: (row.input as { guests?: number })?.guests ?? 0,
            score: (row.simulation as { score?: number })?.score ?? 0,
            createdAt: row.created_at as string,
          })),
        };
      }
    } catch {
      // fall back to memory
    }
  }

  const seen = new Set<string>();
  const items: PlanSummaryItem[] = [];
  for (const p of memoryPlans.values()) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    items.push({
      id: p.id,
      slug: p.slug,
      status: p.status,
      isSample: p.isSample,
      eventType: p.input.eventType,
      city: p.input.city,
      budgetInr: p.input.budgetInr,
      guests: p.input.guests,
      score: p.simulation.score,
      createdAt: p.createdAt,
    });
  }
  items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return { source: "memory", plans: items.slice(0, limit) };
}
