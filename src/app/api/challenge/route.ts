import { NextRequest, NextResponse } from "next/server";
import { runInputChallenge } from "@/lib/agents";
import { DEFAULT_RATE_CARD } from "@/lib/rate-card";
import { EventInput, RateCardEntry } from "@/lib/types";
import { validateEventInputPayload } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      input: EventInput;
      rateCard?: RateCardEntry[];
    };
    const validationError = validateEventInputPayload(body.input);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }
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
