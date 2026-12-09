"use client";

import { CheckCircle2, Compass, Hammer, ShieldAlert, XCircle } from "lucide-react";
import { formatInr } from "@/lib/rate-card";
import { CouncilRoundLog } from "@/lib/types";

interface AgentMessageCardProps {
  roundLog: CouncilRoundLog;
}

export function AgentMessageCard({ roundLog }: AgentMessageCardProps) {
  const { round, sutradhar, karyakarta, nuksdaar } = roundLog;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-[#21164F] text-[#F4D96A] px-2.5 py-1 text-[11px] font-bold">
          Round {round}
        </span>
        <div className="h-px flex-1 bg-[#ECE6D2]" />
      </div>

      {/* SUTRADHAR — DECISION */}
      <div className="rounded-xl border border-[#ECE6D2] border-l-4 border-l-[#FFAA00] bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#FFAA00]" />
            <span className="text-xs font-extrabold tracking-wider text-[#21164F]">
              SUTRADHAR — DECISION
            </span>
          </div>
          <span className="text-[11px] font-medium text-[#77758A]">
            {sutradhar.tasks.length} tasks • {sutradhar.timeline_anchors.length} phases
          </span>
        </div>
        <p className="text-sm text-[#21164F] leading-relaxed">
          {sutradhar.brief_to_workhorse}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {sutradhar.tasks.slice(0, 4).map((t) => (
            <span
              key={t.id}
              className="rounded-md bg-[#FFFDF4] border border-[#ECE6D2] px-2 py-0.5 text-[11px] text-[#21164F]"
            >
              <strong className="text-[#B47800]">{t.priority}</strong> {t.title}
            </span>
          ))}
        </div>
      </div>

      {/* KARYAKARTA — RESPONSE */}
      <div className="rounded-xl border border-[#ECE6D2] border-l-4 border-l-[#21164F] bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Hammer className="h-4 w-4 text-[#21164F]" />
            <span className="text-xs font-extrabold tracking-wider text-[#21164F]">
              KARYAKARTA — RESPONSE
            </span>
          </div>
          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-mono font-bold text-[#21164F]">
            {formatInr(karyakarta.budget.total)} (Est.)
          </span>
        </div>
        <p className="text-sm text-[#21164F] leading-relaxed">
          Prepared {karyakarta.schedule.length} sequential schedule blocks,{" "}
          {karyakarta.budget.items.length} estimated budget categories, and{" "}
          {karyakarta.checklist.length} operational checklist items.
        </p>
      </div>

      {/* NUKSDAAR — OBJECTION / APPROVAL */}
      <div
        className={`rounded-xl border border-l-4 p-4 shadow-xs ${
          nuksdaar.approved
            ? "border-emerald-200 border-l-emerald-600 bg-emerald-50/40"
            : "border-rose-200 border-l-rose-600 bg-rose-50/40"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <ShieldAlert
              className={`h-4 w-4 ${
                nuksdaar.approved ? "text-emerald-700" : "text-rose-700"
              }`}
            />
            <span className="text-xs font-extrabold tracking-wider text-[#21164F]">
              NUKSDAAR — {nuksdaar.approved ? "APPROVED" : "OBJECTION"}
            </span>
          </div>
          <span
            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
              nuksdaar.approved
                ? "bg-emerald-600 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            {nuksdaar.approved ? "All Checks Passed" : `${nuksdaar.objections.length} Issue(s)`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-2.5 text-xs">
          {nuksdaar.code_checks.map((chk, idx) => (
            <div key={idx} className="flex items-start gap-1.5">
              {chk.passed ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span className="text-[#21164F]/90">
                <strong>{chk.rule}:</strong> {chk.detail}
              </span>
            </div>
          ))}
        </div>

        {nuksdaar.objections.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-black/10">
            {nuksdaar.objections.map((o) => (
              <div
                key={o.id}
                className="rounded-lg bg-white p-2.5 border border-rose-200 text-xs"
              >
                <div className="font-bold text-rose-800">{o.issue}</div>
                <div className="text-[#77758A] mt-0.5">Fix: {o.fix_hint}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
