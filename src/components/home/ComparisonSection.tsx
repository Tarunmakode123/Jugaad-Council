"use client";

import { CheckCircle2, XCircle } from "lucide-react";

const TYPICAL_AI = [
  "Single-shot draft with zero verification",
  "Frequently overshoots your actual INR budget",
  "Forgets outdoor rain, DG power, and 10 PM sound permits",
  "No stress test against vendor delays or guest surges",
];

const JUGAAD_COUNCIL = [
  "3 specialized agents debate for up to 3 rounds",
  "Deterministic code validators enforce your hard INR cap",
  "Automatic weather, power, and safety checklist checks",
  "200-trial seeded disruption simulation & Survival Score",
];

export function ComparisonSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <div className="rounded-2xl border border-[#ECE6D2] bg-white/75 p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#77758A]">
            Typical Single-Prompt AI
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-[#77758A]">
            {TYPICAL_AI.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border-2 border-[#21164F]/20 bg-white p-5 shadow-xs space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#21164F]">
            Jugaad Council (3-Agent Verification)
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-[#21164F] font-medium">
            {JUGAAD_COUNCIL.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
