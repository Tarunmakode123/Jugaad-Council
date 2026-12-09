"use client";

import { AlertTriangle, CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";

export type StageStatus = "waiting" | "working" | "completed" | "needs_revision" | "failed";

export interface TimelineStep {
  id: string;
  label: string;
  status: StageStatus;
}

interface AgentActivityTimelineProps {
  steps: TimelineStep[];
}

export function AgentActivityTimeline({ steps }: AgentActivityTimelineProps) {
  return (
    <div className="rounded-2xl border border-[#ECE6D2] bg-white p-5 shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-[#ECE6D2] pb-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#21164F]">
          Agent Activity Timeline
        </h3>
        <span className="text-[11px] text-[#77758A]">Live Execution</span>
      </div>

      <ol className="space-y-2.5">
        {steps.map((step, idx) => {
          const icon =
            step.status === "working" ? (
              <Loader2 className="h-4 w-4 text-[#FFAA00] animate-spin shrink-0" />
            ) : step.status === "completed" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : step.status === "needs_revision" ? (
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            ) : step.status === "failed" ? (
              <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
            ) : (
              <Circle className="h-4 w-4 text-slate-300 shrink-0" />
            );

          const badgeText =
            step.status === "working"
              ? "Working"
              : step.status === "completed"
                ? "Completed"
                : step.status === "needs_revision"
                  ? "Needs revision"
                  : step.status === "failed"
                    ? "Failed"
                    : "Waiting";

          const badgeClass =
            step.status === "working"
              ? "bg-amber-100 text-amber-900"
              : step.status === "completed"
                ? "bg-emerald-50 text-emerald-800"
                : step.status === "needs_revision"
                  ? "bg-amber-50 text-amber-800"
                  : step.status === "failed"
                    ? "bg-rose-50 text-rose-800"
                    : "bg-slate-100 text-[#77758A]";

          return (
            <li
              key={step.id}
              className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 border transition ${
                step.status === "working"
                  ? "border-[#FFAA00] bg-amber-50/40"
                  : "border-transparent bg-[#FFFDF4]/60"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {icon}
                <span
                  className={`text-xs font-medium truncate ${
                    step.status === "waiting" ? "text-[#77758A]" : "text-[#21164F]"
                  }`}
                >
                  {idx + 1}. {step.label}
                </span>
              </div>
              <span
                className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}
              >
                {badgeText}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
