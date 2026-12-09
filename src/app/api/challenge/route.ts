import { NextRequest, NextResponse } from "next/server";
import { runInputChallenge } from "@/lib/agents";
import { DEFAULT_RATE_CARD } from "@/lib/rate-card";
import { EventInput, RateCardEntry } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      input: EventInput;
      rateCard?: RateCardEntry[];
    };
    const result = await runInputChallenge(
      body.input,
      body.rateCard ?? DEFAULT_RATE_CARD
    );
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Input challenge failed" },
      { status: 400 }
    );
  }
}
