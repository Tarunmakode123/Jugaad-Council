"use client";

import Image from "next/image";
import { VoiceAgentId } from "@/lib/sarvam-voices";
import { TimelineStep } from "./AgentActivityTimeline";

interface CouncilStageProps {
  steps: TimelineStep[];
  selectedAgent: VoiceAgentId | "all";
  onSelectAgent: (agent: VoiceAgentId | "all") => void;
  isComplete: boolean;
}

const SEATS: {
  id: VoiceAgentId;
  name: string;
  hindi: string;
  role: string;
  avatar: string;
  workingText: string;
  idleText: string;
}[] = [
  {
    id: "sutradhar",
    name: "Sutradhar",
    hindi: "सूत्रधार",
    role: "Mastermind",
    avatar: "/agents/sutradhar.jpg",
    workingText: "Structuring tasks & timeline anchors...",
    idleText: "Sets strategy & priorities",
  },
  {
    id: "karyakarta",
    name: "Karyakarta",
    hindi: "कार्यकर्ता",
    role: "Workhorse",
    avatar: "/agents/karyakarta.jpg",
    workingText: "Drafting INR budget & schedule...",
    idleText: "Builds schedule & checklist",
  },
  {
    id: "nuksdaar",
    name: "Nuksdaar",
    hindi: "नुक़्सदार",
    role: "Devil's Advocate",
    avatar: "/agents/nuksdaar.jpg",
    workingText: "Auditing risks & code checks...",
    idleText: "Challenges blind spots",
  },
];

export function CouncilStage({
  steps,
  selectedAgent,
  onSelectAgent,
  isComplete,
}: CouncilStageProps) {
  const getStepStatus = (agentId: VoiceAgentId): "working" | "done" | "idle" => {
    if (isComplete) return "done";
    if (agentId === "sutradhar") {
      const s = steps.find((x) => x.id === "sutradhar")?.status;
      return s === "working" ? "working" : s === "completed" ? "done" : "idle";
    }
    if (agentId === "karyakarta") {
      const k = steps.find((x) => x.id === "karyakarta")?.status;
      const r = steps.find((x) => x.id === "revision")?.status;
      return k === "working" || r === "working"
        ? "working"
        : k === "completed"
          ? "done"
          : "idle";
    }
    const ic = steps.find((x) => x.id === "input_challenge")?.status;
    const v = steps.find((x) => x.id === "validators")?.status;
    const n = steps.find((x) => x.id === "nuksdaar")?.status;
    if (ic === "working" || v === "working" || n === "working") return "working";
    if (n === "completed" || n === "needs_revision") return "done";
    return "idle";
  };

  return (
    <div className="rounded-2xl border border-[#ECE6D2] bg-white p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold uppercase tracking-wider text-[#21164F]">
          Interactive Council Table
        </div>
        <span className="text-xs text-[#77758A]">
          {selectedAgent === "all"
            ? "Click any agent to filter messages"
            : `Filtering: ${selectedAgent} (click again to show all)`}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {SEATS.map((seat) => {
          const state = getStepStatus(seat.id);
          const isSelected = selectedAgent === seat.id;
          return (
            <button
              key={seat.id}
              type="button"
              onClick={() => onSelectAgent(isSelected ? "all" : seat.id)}
              className={`text-left rounded-xl border p-3.5 transition flex items-center gap-3 cursor-pointer ${
                state === "working"
                  ? "border-[#FFAA00] bg-amber-50/70 ring-2 ring-[#FFAA00]/40"
                  : isSelected
                    ? "border-[#21164F] bg-[#21164F]/[0.04] ring-2 ring-[#21164F]/20"
                    : "border-[#ECE6D2] bg-[#FFFDF4]/60 hover:border-[#FFAA00]"
              }`}
            >
              <div className="relative shrink-0">
                <Image
                  src={seat.avatar}
                  alt={`${seat.name} (${seat.hindi})`}
                  width={44}
                  height={44}
                  className={`h-11 w-11 rounded-xl object-cover border-2 ${
                    state === "working"
                      ? "border-[#FFAA00]"
                      : state === "done"
                        ? "border-emerald-500"
                        : "border-[#ECE6D2]"
                  }`}
                />
                {state === "working" && (
                  <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[#FFAA00] animate-ping" />
                )}
              </div>

              <div className="min-w-0">
                <div className="text-xs font-bold text-[#21164F] truncate">
                  {seat.name} ({seat.hindi})
                </div>
                <div className="text-[11px] font-medium text-[#77758A]">
                  {seat.role}
                </div>
                <div
                  className={`text-[11px] mt-0.5 truncate ${
                    state === "working"
                      ? "text-[#B47800] font-semibold"
                      : "text-[#77758A]"
                  }`}
                >
                  {state === "working" ? seat.workingText : seat.idleText}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
