"use client";

import Image from "next/image";
import { CheckCircle2, XCircle } from "lucide-react";
import { formatInr } from "@/lib/rate-card";
import { VoiceAgentId } from "@/lib/sarvam-voices";
import { CouncilRoundLog } from "@/lib/types";

interface AgentMessageCardProps {
  roundLog: CouncilRoundLog;
  filterAgent?: VoiceAgentId | "all";
}

export function AgentMessageCard({
  roundLog,
  filterAgent = "all",
}: AgentMessageCardProps) {
  const { round, sutradhar, karyakarta, nuksdaar } = roundLog;
  const showS = filterAgent === "all" || filterAgent === "sutradhar";
  const showK = filterAgent === "all" || filterAgent === "karyakarta";
  const showN = filterAgent === "all" || filterAgent === "nuksdaar";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="rounded-lg bg-[#21164F] text-[#F4D96A] px-3 py-1 text-xs font-bold">
          Round {round}
        </span>
        <div className="h-px flex-1 bg-[#ECE6D2]" />
      </div>

      {/* SUTRADHAR — DECISION */}
      {showS && <div className="rounded-2xl border border-[#ECE6D2] border-l-4 border-l-[#FFAA00] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <Image
              src="/agents/sutradhar.jpg"
              alt="Sutradhar (सूत्रधार)"
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl object-cover border border-[#FFAA00]/60 shrink-0"
            />
            <span className="text-xs font-extrabold tracking-wider text-[#21164F]">
              SUTRADHAR (सूत्रधार) — DECISION
            </span>
          </div>
          <span className="text-xs font-medium text-[#77758A]">
            {sutradhar.tasks.length} tasks • {sutradhar.timeline_anchors.length} phases
          </span>
        </div>
        <p className="text-sm text-[#21164F] leading-relaxed">
          {sutradhar.brief_to_workhorse}
        </p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          {sutradhar.tasks.slice(0, 4).map((t) => (
            <span
              key={t.id}
              className="rounded-lg bg-[#FFFDF4] border border-[#ECE6D2] px-2.5 py-1 text-xs text-[#21164F]"
            >
              <strong className="text-[#B47800]">{t.priority}</strong> {t.title}
            </span>
          ))}
        </div>
      </div>}

      {/* KARYAKARTA — RESPONSE */}
      {showK && <div className="rounded-2xl border border-[#ECE6D2] border-l-4 border-l-[#21164F] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <Image
              src="/agents/karyakarta.jpg"
              alt="Karyakarta (कार्यकर्ता)"
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl object-cover border border-emerald-400/60 shrink-0"
            />
            <span className="text-xs font-extrabold tracking-wider text-[#21164F]">
              KARYAKARTA (कार्यकर्ता) — RESPONSE
            </span>
          </div>
          <span className="rounded-lg bg-indigo-50 px-3 py-1 text-xs font-mono font-bold text-[#21164F]">
            {formatInr(karyakarta.budget.total)} (Est.)
          </span>
        </div>
        <p className="text-sm text-[#21164F] leading-relaxed">
          Prepared {karyakarta.schedule.length} sequential schedule blocks,{" "}
          {karyakarta.budget.items.length} estimated budget categories, and{" "}
          {karyakarta.checklist.length} operational checklist items.
        </p>
      </div>}

      {/* NUKSDAAR — OBJECTION / APPROVAL */}
      {showN && <div
        className={`rounded-2xl border border-l-4 p-5 shadow-xs ${
          nuksdaar.approved
            ? "border-emerald-200 border-l-emerald-600 bg-emerald-50/40"
            : "border-rose-200 border-l-rose-600 bg-rose-50/40"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <Image
              src="/agents/nuksdaar.jpg"
              alt="Nuksdaar (नुक़्सदार)"
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl object-cover border border-rose-400/60 shrink-0"
            />
            <span className="text-xs font-extrabold tracking-wider text-[#21164F]">
              NUKSDAAR (नुक़्सदार) — {nuksdaar.approved ? "APPROVED" : "OBJECTION"}
            </span>
          </div>
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
              nuksdaar.approved
                ? "bg-emerald-600 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            {nuksdaar.approved ? "All Checks Passed" : `${nuksdaar.objections.length} Issue(s)`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3 text-xs">
          {nuksdaar.code_checks.map((chk, idx) => (
            <div key={idx} className="flex items-start gap-2">
              {chk.passed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span className="text-[#21164F]/90 leading-snug">
                <strong>{chk.rule}:</strong> {chk.detail}
              </span>
            </div>
          ))}
        </div>

        {nuksdaar.objections.length > 0 && (
          <div className="space-y-2.5 pt-3 border-t border-black/10">
            {nuksdaar.objections.map((o) => (
              <div
                key={o.id}
                className="rounded-xl bg-white p-3.5 border border-rose-200 text-sm"
              >
                <div className="font-bold text-rose-800">{o.issue}</div>
                <div className="text-xs text-[#77758A] mt-1">Fix: {o.fix_hint}</div>
              </div>
            ))}
          </div>
        )}
      </div>}
    </div>
  );
}
