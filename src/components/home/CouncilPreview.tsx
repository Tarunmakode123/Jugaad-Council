"use client";

import { AlertTriangle, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { NuksdaarOutput } from "@/lib/types";
import { AgentProfileCard } from "./AgentProfileCard";

interface CouncilPreviewProps {
  challengeResult: NuksdaarOutput | null;
  onProceedAfterChallenge?: () => void;
  isSubmitting?: boolean;
}

const WORKFLOW_STEPS = [
  { step: "1. Plan", detail: "Sutradhar & Karyakarta structure tasks, schedule & budget." },
  { step: "2. Debate", detail: "Nuksdaar challenges blind spots for up to 3 rounds." },
  { step: "3. Validate", detail: "Code validators enforce INR cap, buffers & safety items." },
  { step: "4. Simulate", detail: "200 seeded disruption trials compute Survival Score." },
];

export function CouncilPreview({
  challengeResult,
  onProceedAfterChallenge,
  isSubmitting = false,
}: CouncilPreviewProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-5">
      {challengeResult && (
        <div className="rounded-2xl border-2 border-[#21164F] bg-white p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-rose-700">
                Pre-Planning Audit
              </span>
              <h3 className="text-lg font-bold text-[#21164F]">
                Nuksdaar&apos;s Input Challenge
              </h3>
            </div>
            <span
              className={`rounded-lg px-3 py-1 text-xs font-bold ${
                challengeResult.approved
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-amber-50 text-amber-900 border border-amber-300"
              }`}
            >
              {challengeResult.approved ? "Inputs Viable" : "Warnings Flagged"}
            </span>
          </div>

          <div className="space-y-2.5 text-sm">
            {challengeResult.code_checks.map((c, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2"
              >
                <span className="font-semibold text-[#21164F]">{c.rule}</span>
                <span
                  className={
                    c.passed
                      ? "text-emerald-700 font-medium text-right text-xs"
                      : "text-rose-700 font-semibold text-right text-xs"
                  }
                >
                  {c.detail}
                </span>
              </div>
            ))}
          </div>

          {challengeResult.objections.length > 0 && (
            <div className="space-y-2.5">
              {challengeResult.objections.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl bg-rose-50/70 border border-rose-200 p-3.5 text-sm"
                >
                  <div className="font-bold text-rose-800 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{o.issue}</span>
                  </div>
                  <div className="text-xs text-[#77758A] mt-1">{o.fix_hint}</div>
                </div>
              ))}
            </div>
          )}

          {onProceedAfterChallenge && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onProceedAfterChallenge}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFAA00] hover:bg-[#f5b638] text-[#171039] font-bold px-5 py-3 text-sm shadow-xs transition disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {isSubmitting ? "Convening Council..." : "Acknowledge & Start Debate →"}
            </button>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-[#21164F]">
            {t.meetCouncil}
          </h2>
          <span className="text-xs font-medium text-[#77758A]">
            {t.collaboratingAgents}
          </span>
        </div>

        <div className="space-y-4">
          <AgentProfileCard id="sutradhar" status={challengeResult ? "active" : "standby"} />
          <AgentProfileCard id="karyakarta" status="standby" />
          <AgentProfileCard id="nuksdaar" status={challengeResult ? "done" : "standby"} />
        </div>
      </div>

      {/* Compact Workflow Explainer */}
      <div className="rounded-2xl border border-[#ECE6D2] bg-white p-5 shadow-xs space-y-3">
        <div className="text-xs font-bold tracking-wider uppercase text-[#21164F]">
          Plan → Debate → Validate → Simulate
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {WORKFLOW_STEPS.map((w) => (
            <div
              key={w.step}
              className="rounded-xl bg-[#FFFDF4] border border-[#ECE6D2] p-3"
            >
              <div className="text-xs font-bold text-[#21164F]">{w.step}</div>
              <p className="text-xs text-[#77758A] mt-1 leading-relaxed">
                {w.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
