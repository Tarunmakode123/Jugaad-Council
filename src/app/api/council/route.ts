import { NextRequest, NextResponse } from "next/server";
import { runCouncilLoop } from "@/lib/agents";
import { DEFAULT_RATE_CARD } from "@/lib/rate-card";
import { buildSamplePlanRecord } from "@/lib/sample-plan";
import { savePlanRecord } from "@/lib/supabase";
import { EventInput, RateCardEntry } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      input: EventInput;
      rateCard?: RateCardEntry[];
      useSample?: boolean;
    };

    const plan = body.useSample
      ? buildSamplePlanRecord(body.input)
      : await runCouncilLoop(body.input, body.rateCard ?? DEFAULT_RATE_CARD);

    await savePlanRecord(plan);
    return NextResponse.json(plan);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Council loop failed" },
      { status: 500 }
    );
  }
}
