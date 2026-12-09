"use client";

import { useLanguage } from "@/components/shared/LanguageContext";
import { formatInr } from "@/lib/rate-card";
import { BudgetItem } from "@/lib/types";

interface BudgetBreakdownProps {
  items: BudgetItem[];
  budgetCapInr: number;
}

const BAR_COLORS = [
  "bg-[#21164F]",
  "bg-[#FFAA00]",
  "bg-indigo-600",
  "bg-amber-600",
  "bg-emerald-600",
  "bg-slate-600",
];

export function BudgetBreakdown({ items, budgetCapInr }: BudgetBreakdownProps) {
  const { t } = useLanguage();
  const totalAllocated = items.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
  const remaining = Math.max(0, budgetCapInr - totalAllocated);

  return (
    <div className="rounded-2xl border border-[#ECE6D2] bg-white p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE6D2] pb-4">
        <div>
          <h3 className="text-base font-bold text-[#21164F]">
            {t.budgetTitle}
          </h3>
          <p className="text-xs text-[#77758A]">
            {t.rateDisclaimer} Cap: {formatInr(budgetCapInr)}
          </p>
        </div>

        <div className="flex items-center gap-6 text-right">
          <div>
            <span className="block text-[11px] text-[#77758A]">{t.allocatedEst}</span>
            <span className="text-lg font-mono font-extrabold text-[#21164F]">
              {formatInr(totalAllocated)}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[#77758A]">{t.remainingCap}</span>
            <span className="text-lg font-mono font-extrabold text-emerald-700">
              {formatInr(remaining)}
            </span>
          </div>
        </div>
      </div>

      {/* Stacked Overview Bar */}
      <div className="h-3 w-full rounded-full bg-[#FFFDF4] border border-[#ECE6D2] overflow-hidden flex">
        {items.map((item, idx) => {
          const pct = totalAllocated > 0 ? (item.amount / totalAllocated) * 100 : 0;
          return (
            <div
              key={idx}
              className={`${BAR_COLORS[idx % BAR_COLORS.length]} h-full`}
              style={{ width: `${pct}%` }}
              title={`${item.category}: ${formatInr(item.amount)}`}
            />
          );
        })}
      </div>

      {/* Category Rows */}
      <div className="space-y-3">
        {items.map((item, idx) => {
          const pct = totalAllocated > 0 ? Math.round((item.amount / totalAllocated) * 100) : 0;
          return (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`h-2.5 w-2.5 rounded-xs shrink-0 ${
                      BAR_COLORS[idx % BAR_COLORS.length]
                    }`}
                  />
                  <span className="font-semibold text-[#21164F] truncate">
                    {item.category}
                  </span>
                  <span className="rounded bg-[#FFFDF4] border border-[#ECE6D2] px-1.5 py-0.5 text-[10px] font-medium text-[#77758A]">
                    Estimated
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0 font-mono">
                  <span className="text-xs text-[#77758A]">{pct}%</span>
                  <span className="font-bold text-[#21164F]">
                    {formatInr(item.amount)}
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {item.note && (
                <p className="text-[11px] text-[#77758A] pl-4">{item.note}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
