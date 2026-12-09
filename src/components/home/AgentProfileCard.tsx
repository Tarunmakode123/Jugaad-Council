"use client";

import Image from "next/image";
import { useLanguage } from "@/components/shared/LanguageContext";

export interface AgentProfileProps {
  id: "sutradhar" | "karyakarta" | "nuksdaar";
  status?: "standby" | "active" | "done";
}

const AGENT_META = {
  sutradhar: {
    name: "Sutradhar (सूत्रधार)",
    role: "The Mastermind",
    personality: "Strategic, structured, and organized.",
    responsibility:
      "Breaks your event into priorities, dependencies, owners, and execution milestones.",
    capabilities: ["Task Decomposition", "Timeline Anchors", "Revision Briefs"],
    avatar: "/agents/sutradhar.jpg",
    avatarBorder: "border-[#FFAA00]/60",
    accentBorder: "border-l-[#FFAA00]",
  },
  karyakarta: {
    name: "Karyakarta (कार्यकर्ता)",
    role: "The Workhorse",
    personality: "Practical, action-oriented, and detail-focused.",
    responsibility:
      "Turns the strategy into a realistic schedule, INR budget split, and actionable checklist.",
    capabilities: ["INR Budget Cap", "Buffer Scheduling", "Ops Checklist"],
    avatar: "/agents/karyakarta.jpg",
    avatarBorder: "border-emerald-400/60",
    accentBorder: "border-l-[#21164F]",
  },
  nuksdaar: {
    name: "Nuksdaar (नुक़्सदार)",
    role: "The Devil's Advocate",
    personality: "Skeptical, experienced, and risk-focused.",
    responsibility:
      "Questions assumptions, detects weaknesses, and challenges the plan before reality does.",
    capabilities: ["Input Challenge", "Code Validators", "200-Trial Stress Test"],
    avatar: "/agents/nuksdaar.jpg",
    avatarBorder: "border-rose-400/60",
    accentBorder: "border-l-rose-600",
  },
} as const;

export function AgentProfileCard({ id, status = "standby" }: AgentProfileProps) {
  const { t } = useLanguage();
  const agent = AGENT_META[id];

  return (
    <div
      className={`rounded-2xl border border-[#ECE6D2] border-l-4 ${agent.accentBorder} bg-white p-5 shadow-xs hover:shadow-sm transition`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <Image
            src={agent.avatar}
            alt={agent.name}
            width={48}
            height={48}
            className={`h-12 w-12 rounded-xl object-cover border-2 ${agent.avatarBorder} shrink-0`}
          />
          <div>
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="text-base font-bold text-[#21164F]">{agent.name}</h3>
              <span className="text-xs font-medium text-[#77758A]">
                {agent.role}
              </span>
            </div>
            <p className="text-xs font-medium text-[#77758A] mt-0.5">
              {agent.personality}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold shrink-0 ${
            status === "active"
              ? "bg-amber-100 text-amber-900"
              : status === "done"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-[#77758A]"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              status === "active"
                ? "bg-[#FFAA00] animate-pulse"
                : status === "done"
                  ? "bg-emerald-600"
                  : "bg-slate-400"
            }`}
          />
          {status === "active" ? t.active : status === "done" ? t.ready : t.standby}
        </span>
      </div>

      <p className="text-sm text-[#21164F]/90 mt-3 leading-relaxed">
        {agent.responsibility}
      </p>

      <div className="mt-3.5 flex flex-wrap gap-2">
        {agent.capabilities.map((cap) => (
          <span
            key={cap}
            className="rounded-lg bg-[#FFFDF4] border border-[#ECE6D2] px-2.5 py-1 text-xs font-medium text-[#21164F]/85"
          >
            {cap}
          </span>
        ))}
      </div>
    </div>
  );
}
