"use client";

import { Compass, Hammer, ShieldAlert } from "lucide-react";

export interface AgentProfileProps {
  id: "sutradhar" | "karyakarta" | "nuksdaar";
  status?: "standby" | "active" | "done";
}

const AGENT_META = {
  sutradhar: {
    name: "SUTRADHAR",
    role: "The Mastermind",
    personality: "Strategic • Structured • Organized",
    description:
      "Breaks your event into priorities, dependencies, responsibilities, and execution milestones.",
    responsibilities: ["Task breakdown", "Timeline anchors", "Owner assignment"],
    icon: Compass,
    accentBg: "bg-amber-50",
    accentText: "text-[#B47800]",
    accentBorder: "border-l-[#FFAA00]",
  },
  karyakarta: {
    name: "KARYAKARTA",
    role: "The Workhorse",
    personality: "Practical • Action-oriented • Detail-focused",
    description:
      "Turns the strategy into a realistic schedule, budget allocation, and actionable checklist.",
    responsibilities: ["INR budget split", "Buffer-aware schedule", "Execution checklist"],
    icon: Hammer,
    accentBg: "bg-indigo-50",
    accentText: "text-[#21164F]",
    accentBorder: "border-l-[#21164F]",
  },
  nuksdaar: {
    name: "NUKSDAAR",
    role: "The Devil's Advocate",
    personality: "Skeptical • Experienced • Risk-focused",
    description:
      "Questions assumptions, detects weaknesses, and challenges the plan before reality does.",
    responsibilities: ["Input challenge", "Code validators", "200-trial stress test"],
    icon: ShieldAlert,
    accentBg: "bg-rose-50",
    accentText: "text-rose-700",
    accentBorder: "border-l-rose-600",
  },
} as const;

export function AgentProfileCard({ id, status = "standby" }: AgentProfileProps) {
  const agent = AGENT_META[id];
  const Icon = agent.icon;

  return (
    <div
      className={`rounded-xl border border-[#ECE6D2] border-l-4 ${agent.accentBorder} bg-white p-4 shadow-xs hover:shadow-sm transition`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`h-9 w-9 rounded-lg ${agent.accentBg} ${agent.accentText} flex items-center justify-center shrink-0`}>
            <Icon className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-extrabold tracking-wider text-[#21164F]">
                {agent.name}
              </h3>
              <span className="text-[11px] font-medium text-[#77758A]">
                — {agent.role}
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#77758A] mt-0.5">
              {agent.personality}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
            status === "active"
              ? "bg-amber-100 text-amber-900"
              : status === "done"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-[#77758A]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              status === "active"
                ? "bg-[#FFAA00] animate-pulse"
                : status === "done"
                  ? "bg-emerald-600"
                  : "bg-slate-400"
            }`}
          />
          {status === "active" ? "Active" : status === "done" ? "Ready" : "Standby"}
        </span>
      </div>

      <p className="text-xs text-[#21164F]/85 mt-2.5 leading-relaxed">
        {agent.description}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {agent.responsibilities.map((r) => (
          <span
            key={r}
            className="rounded-md bg-[#FFFDF4] border border-[#ECE6D2] px-2 py-0.5 text-[10px] font-medium text-[#77758A]"
          >
            {r}
          </span>
        ))}
      </div>
    </div>
  );
}
