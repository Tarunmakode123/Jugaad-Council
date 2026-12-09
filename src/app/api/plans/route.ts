import { NextResponse } from "next/server";
import { listRecentPlans } from "@/lib/supabase";

export async function GET() {
  const result = await listRecentPlans(12);
  return NextResponse.json(result);
}
