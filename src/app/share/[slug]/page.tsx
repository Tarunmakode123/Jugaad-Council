import { Suspense } from "react";
import Link from "next/link";
import { CouncilRoom } from "@/components/CouncilRoom";
import { buildSamplePlanRecord } from "@/lib/sample-plan";
import { getPlanRecord } from "@/lib/supabase";

async function SharePlanContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plan =
    (await getPlanRecord(slug)) ??
    (slug === "sample-pune-fest" ? buildSamplePlanRecord() : null);

  if (!plan) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center space-y-3">
        <h2 className="text-xl font-extrabold text-[#1A1446]">
          Shared Plan Not Found
        </h2>
        <p className="text-sm text-slate-600">
          This plan may have expired from temporary memory (configure Supabase for permanent share links).
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-[#1A1446] text-amber-300 font-bold px-4 py-2 text-xs"
        >
          Back to Planner Studio
        </Link>
      </div>
    );
  }

  return <CouncilRoom plan={plan} />;
}

export default function SharePlanPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-2 w-full festive-border" />
      <header className="bg-[#1A1446] text-white border-b border-amber-500/40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <Link href="/" className="text-lg font-black text-amber-300">
              Jugaad Council
            </Link>
            <p className="text-xs text-indigo-200 italic">Shared War-Room Report</p>
          </div>
          <Link
            href="/"
            className="rounded-xl bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-[#1A1446]"
          >
            Plan Your Event
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center text-sm font-semibold text-[#1A1446]">
              Loading War-Room Report...
            </div>
          }
        >
          <SharePlanContent params={props.params} />
        </Suspense>
      </main>
    </div>
  );
}
