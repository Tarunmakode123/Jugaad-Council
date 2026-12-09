"use client";

import { CheckCircle2, GitCompare, XCircle } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { formatInr } from "@/lib/rate-card";
import { CouncilRoundLog } from "@/lib/types";

interface RoundComparisonProps {
  rounds: CouncilRoundLog[];
}

export function RoundComparison({ rounds }: RoundComparisonProps) {
  const { t } = useLanguage();
  if (rounds.length === 0) return null;

  return (
    <div className="rounded-2xl border border-[#ECE6D2] bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-[#ECE6D2] pb-2.5">
        <div className="flex items-center gap-2">
          <GitCompare className="h-4 w-4 text-[#21164F]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#21164F]">
            {t.revisionHistory}
          </h3>
        </div>
        <span className="text-[11px] text-[#77758A]">
          {rounds.length} {rounds.length === 1 ? "Round" : "Rounds"}
        </span>
      </div>

      <div className="space-y-3">
        {rounds.map((r) => (
          <div
            key={r.round}
            className="rounded-xl border border-[#ECE6D2] bg-[#FFFDF4]/70 p-3.5 text-xs space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-[#21164F]">
                <span>Round {r.round}</span>
                {r.nuksdaar.approved ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-rose-700">
                    <XCircle className="h-3.5 w-3.5" /> Revisions Requested
                  </span>
                )}
              </div>
              <span className="font-mono font-bold text-[#21164F]">
                {formatInr(r.karyakarta.budget.total)} (Est.)
              </span>
            </div>

            {r.diffFromPrev && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1.5 border-t border-[#ECE6D2]">
                <div>
                  <span className="text-[#77758A] block">Budget Delta</span>
                  <span
                    className={`font-mono font-bold ${
                      r.diffFromPrev.budgetDeltaInr <= 0
                        ? "text-emerald-700"
                        : "text-rose-700"
                    }`}
                  >
                    {r.diffFromPrev.budgetDeltaInr <= 0 ? "" : "+"}
                    {formatInr(r.diffFromPrev.budgetDeltaInr)}
                  </span>
                </div>
                <div>
                  <span className="text-[#77758A] block">Schedule Changes</span>
                  <span className="font-semibold text-[#21164F]">
                    +{r.diffFromPrev.addedSchedule.length} added / -
                    {r.diffFromPrev.removedSchedule.length} removed
                  </span>
                </div>
                <div>
                  <span className="text-[#77758A] block">Checklist Added</span>
                  <span className="font-semibold text-[#21164F]">
                    +{r.diffFromPrev.addedChecklist.length} items
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
