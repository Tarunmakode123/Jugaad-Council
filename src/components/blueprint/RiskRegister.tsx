"use client";

import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { CodeCheckResult, Objection } from "@/lib/types";

interface RiskRegisterProps {
  checks: CodeCheckResult[];
  objections: Objection[];
}

export function RiskRegister({ checks, objections }: RiskRegisterProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl border border-[#ECE6D2] bg-white p-6 shadow-xs space-y-5">
      <div className="border-b border-[#ECE6D2] pb-3">
        <h3 className="text-base font-bold text-[#21164F]">
          {t.riskTitle}
        </h3>
        <p className="text-xs text-[#77758A]">
          {t.riskSub}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {checks.map((chk, idx) => (
          <div
            key={idx}
            className={`rounded-xl border p-3.5 text-xs ${
              chk.passed
                ? "border-emerald-200 bg-emerald-50/40"
                : "border-rose-200 bg-rose-50/50"
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold text-[#21164F] mb-1">
              {chk.passed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
              )}
              <span>{chk.rule}</span>
            </div>
            <p className="text-[#77758A]">{chk.detail}</p>
          </div>
        ))}
      </div>

      {objections.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#77758A]">
            Open Risk Advisories
          </div>
          {objections.map((o) => (
            <div
              key={o.id}
              className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#21164F]">{o.issue}</span>
                <span className="rounded bg-amber-200/70 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-950">
                  {o.severity}
                </span>
              </div>
              <p className="text-[#77758A]">
                <strong className="text-[#21164F]">Mitigation:</strong> {o.fix_hint}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
