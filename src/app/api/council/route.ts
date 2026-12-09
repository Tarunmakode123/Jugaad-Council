import { NextRequest, NextResponse } from "next/server";
import { CouncilStreamEvent, runCouncilLoop } from "@/lib/agents";
import { GeminiRateLimitError, isQuotaOrRateError } from "@/lib/gemini-client";
import { DEFAULT_RATE_CARD } from "@/lib/rate-card";
import { buildSamplePlanRecord } from "@/lib/sample-plan";
import { savePlanRecord } from "@/lib/supabase";
import { EventInput, RateCardEntry } from "@/lib/types";
import { validateEventInputPayload } from "@/lib/validators";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const isStream = req.nextUrl.searchParams.get("stream") === "1";

  try {
    const body = (await req.json()) as {
      input: EventInput;
      rateCard?: RateCardEntry[];
      useSample?: boolean;
    };

    const validationError = validateEventInputPayload(body.input);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    if (!isStream) {
      const plan = body.useSample
        ? buildSamplePlanRecord(body.input)
        : await runCouncilLoop(body.input, body.rateCard ?? DEFAULT_RATE_CARD);
      await savePlanRecord(plan);
      return NextResponse.json(plan);
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (ev: CouncilStreamEvent) => {
          controller.enqueue(encoder.encode(JSON.stringify(ev) + "\n"));
        };
        try {
          if (body.useSample) {
            const sample = buildSamplePlanRecord(body.input);
            await savePlanRecord(sample);
            send({ type: "challenge", payload: sample.inputChallenge });
            for (const r of sample.rounds) send({ type: "round", payload: r });
            send({ type: "complete", payload: sample });
          } else {
            const plan = await runCouncilLoop(
              body.input,
              body.rateCard ?? DEFAULT_RATE_CARD,
              async (ev) => {
                send(ev);
              }
            );
            await savePlanRecord(plan);
          }
        } catch (err) {
          const isRateLimit =
            err instanceof GeminiRateLimitError || isQuotaOrRateError(err);
          send({
            type: "error",
            message: isRateLimit
              ? "Gemini AI rate limit reached across all configured API keys. Please wait ~30 seconds and retry, or click Sample Plan."
              : err instanceof Error
                ? err.message
                : "Council loop failed",
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Council loop failed" },
      { status: 500 }
    );
  }
}
