"use client";

import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { NuksdaarOutput } from "@/lib/types";
import { AgentProfileCard } from "./AgentProfileCard";

interface CouncilPreviewProps {
  challengeResult: NuksdaarOutput | null;
  onProceedAfterChallenge?: () => void;
  isSubmitting?: boolean;
}

export function CouncilPreview({
  challengeResult,
  onProceedAfterChallenge,
  isSubmitting = false,
}: CouncilPreviewProps) {
  return (
    <div className="space-y-4">
      {challengeResult && (
        <div className="rounded-2xl border-2 border-[#21164F] bg-white p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                Pre-Planning Audit
              </span>
              <h3 className="text-base font-bold text-[#21164F]">
                Nuksdaar&apos;s Input Challenge
              </h3>
            </div>
            <span
              className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                challengeResult.approved
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-amber-50 text-amber-900 border border-amber-300"
              }`}
            >
              {challengeResult.approved ? "Inputs Viable" : "Warnings Flagged"}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            {challengeResult.code_checks.map((c, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5"
              >
                <span className="font-semibold text-[#21164F]">{c.rule}</span>
                <span
                  className={
                    c.passed
                      ? "text-emerald-700 font-medium text-right"
                      : "text-rose-700 font-semibold text-right"
                  }
                >
                  {c.detail}
                </span>
              </div>
            ))}
          </div>

          {challengeResult.objections.length > 0 && (
            <div className="space-y-2">
              {challengeResult.objections.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl bg-rose-50/70 border border-rose-200 p-3 text-xs"
                >
                  <div className="font-bold text-rose-800 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{o.issue}</span>
                  </div>
                  <div className="text-[#77758A] mt-1">{o.fix_hint}</div>
                </div>
              ))}
            </div>
          )}

          {onProceedAfterChallenge && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onProceedAfterChallenge}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFAA00] hover:bg-[#f5b638] text-[#171039] font-bold px-4 py-2.5 text-sm shadow-xs transition disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {isSubmitting ? "Convening Council..." : "Acknowledge & Start Debate →"}
            </button>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-[#ECE6D2] bg-white/80 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#21164F]">
            The Council Lineup
          </h2>
          <span className="text-[11px] font-medium text-[#77758A]">
            3 Autonomous Agents
          </span>
        </div>

        <div className="space-y-3">
          <AgentProfileCard id="sutradhar" status={challengeResult ? "active" : "standby"} />
          <AgentProfileCard id="karyakarta" status="standby" />
          <AgentProfileCard id="nuksdaar" status={challengeResult ? "done" : "standby"} />
        </div>

        <div className="rounded-xl bg-[#FFFDF4] border border-[#ECE6D2] p-3.5 text-xs text-[#77758A] flex items-start gap-2.5">
          <CheckCircle2 className="h-4 w-4 text-[#FFAA00] shrink-0 mt-0.5" />
          <span>
            Unlike single-prompt planners, Jugaad Council enforces hard INR budget caps, deterministic schedule checks, and 200 simulated disruption trials.
          </span>
        </div>
      </div>
    </div>
  );
}
