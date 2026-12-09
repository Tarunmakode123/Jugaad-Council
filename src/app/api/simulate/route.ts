import { NextRequest, NextResponse } from "next/server";
import { runResilienceSimulation } from "@/lib/simulation";
import { EventInput, KaryakartaOutput } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      planId: string;
      input: EventInput;
      plan: KaryakartaOutput;
    };
    const report = runResilienceSimulation(body.planId, body.input, body.plan);
    return NextResponse.json(report);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Simulation failed" },
      { status: 400 }
    );
  }
}
