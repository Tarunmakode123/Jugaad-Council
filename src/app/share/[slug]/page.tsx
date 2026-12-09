import { Suspense } from "react";
import Link from "next/link";
import { EventBlueprint } from "@/components/blueprint/EventBlueprint";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { buildSamplePlanRecord } from "@/lib/sample-plan";
import { getPlanRecord } from "@/lib/supabase";

async function SharePlanContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plan =
    (await getPlanRecord(slug)) ??
    (slug === "sample-pune-fest" ? buildSamplePlanRecord() : null);

  if (!plan) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="rounded-2xl border border-[#ECE6D2] bg-white p-8 text-center space-y-3 shadow-xs">
          <h2 className="text-xl font-bold text-[#21164F]">
            Shared Plan Not Found
          </h2>
          <p className="text-sm text-[#77758A]">
            This plan may have expired from temporary memory (configure Supabase for permanent share links).
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-[#21164F] text-[#FFAA00] font-bold px-5 py-2.5 text-xs"
          >
            Back to Planner Studio
          </Link>
        </div>
      </div>
    );
  }

  return <EventBlueprint plan={plan} />;
}

export default function SharePlanPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm font-semibold text-[#21164F]">
              Loading Shared Event Blueprint...
            </div>
          }
        >
          <SharePlanContent params={props.params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
