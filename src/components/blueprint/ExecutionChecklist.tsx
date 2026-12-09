"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";

interface ChecklistItem {
  id: string;
  item: string;
  category: string;
  due_before_hrs: number;
  critical: boolean;
}

interface ExecutionChecklistProps {
  items: ChecklistItem[];
}

export function ExecutionChecklist({ items }: ExecutionChecklistProps) {
  const { t } = useLanguage();
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());

  const toggle = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const completedCount = checkedIds.size;
  const pct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-[#ECE6D2] bg-white p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE6D2] pb-3">
        <div>
          <h3 className="text-base font-bold text-[#21164F]">
            {t.checklistTitle}
          </h3>
          <p className="text-xs text-[#77758A]">
            {t.checklistSub}
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono font-bold text-[#21164F]">
            {completedCount} / {items.length} completed ({pct}%)
          </span>
          <div className="w-32 h-1.5 rounded-full bg-slate-100 mt-1 overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((c) => {
          const done = checkedIds.has(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggle(c.id)}
              className={`text-left rounded-xl border p-3.5 flex items-start gap-3 transition ${
                done
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-[#ECE6D2] bg-[#FFFDF4]/60 hover:border-[#FFAA00]"
              }`}
            >
              <span
                className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                  done
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "bg-white border-slate-300"
                }`}
              >
                {done && <Check className="h-3.5 w-3.5" />}
              </span>

              <div className="flex-1 min-w-0">
                <div
                  className={`text-xs sm:text-sm font-semibold ${
                    done ? "line-through text-[#77758A]" : "text-[#21164F]"
                  }`}
                >
                  {c.item}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[#77758A]">
                  <span>{c.category}</span>
                  <span>•</span>
                  <span>Due {c.due_before_hrs}h prior</span>
                  {c.critical && (
                    <span className="rounded bg-rose-100 text-rose-800 px-1.5 py-0.5 text-[10px] font-bold">
                      Critical
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
