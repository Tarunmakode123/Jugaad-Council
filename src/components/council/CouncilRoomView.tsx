"use client";

import { ArrowRight, CheckCircle2, Sparkles, Volume2, VolumeX, XCircle } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { CouncilRoundLog, EventInput, PlanRecord } from "@/lib/types";
import { AgentActivityTimeline, TimelineStep } from "./AgentActivityTimeline";
import { AgentMessageCard } from "./AgentMessageCard";
import { RoundComparison } from "./RoundComparison";

interface CouncilRoomViewProps {
  input: EventInput;
  steps: TimelineStep[];
  currentRound: number;
  rounds: CouncilRoundLog[];
  completedPlan: PlanRecord | null;
  errorMsg: string | null;
  onViewBlueprint: () => void;
}

export function CouncilRoomView({
  input,
  steps,
  currentRound,
  rounds,
  completedPlan,
  errorMsg,
  onViewBlueprint,
}: CouncilRoomViewProps) {
  const [speaking, setSpeaking] = useState(false);
  const { language, t } = useLanguage();

  const completedCount = steps.filter((s) => s.status === "completed").length;
  const progressPct = Math.round((completedCount / steps.length) * 100);

  const handleSpeakDebate = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const lines = rounds.map(
      (r) =>
        `Round ${r.round}. Sutradhar: ${r.sutradhar.brief_to_workhorse}. Karyakarta planned ${r.karyakarta.budget.total} rupees. Nuksdaar ${
          r.nuksdaar.approved
            ? "approved the plan."
            : "objected: " + r.nuksdaar.objections.map((o) => o.issue).join(". ")
        }`
    );
    const utter = new SpeechSynthesisUtterance(lines.join(" "));
    utter.lang = language === "hi" ? "hi-IN" : "en-IN";
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6">
      {/* Council Room Header */}
      <div className="rounded-2xl bg-[#171039] text-white p-6 sm:p-7 shadow-lg border border-[#21164F] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFAA00] px-3 py-1 text-xs font-bold text-[#171039]">
                {t.activeRound}: {currentRound} / 3
              </span>
              {completedPlan && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold ${
                    completedPlan.status === "approved"
                      ? "bg-emerald-600 text-white"
                      : completedPlan.status === "sample"
                        ? "bg-white/15 text-[#F4D96A]"
                        : "bg-rose-600 text-white"
                  }`}
                >
                  {completedPlan.status === "approved" ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Council Approved
                    </>
                  ) : completedPlan.status === "sample" ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> Sample Plan
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> Not Approved
                    </>
                  )}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {t.councilInSession}
            </h1>
            <p className="text-sm text-indigo-200">
              {input.eventType} • {input.city} ({input.cityTier}) • {input.guests} guests
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {rounds.length > 0 && (
              <button
                type="button"
                onClick={handleSpeakDebate}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white border border-white/15 transition"
              >
                {speaking ? (
                  <>
                    <VolumeX className="h-4 w-4 text-[#FFAA00]" /> {t.stopAudio}
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 text-[#FFAA00]" /> {t.hearDebate}
                  </>
                )}
              </button>
            )}

            {completedPlan && (
              <button
                type="button"
                onClick={onViewBlueprint}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFAA00] hover:bg-[#f5b638] text-[#171039] font-bold px-5 py-2.5 text-sm shadow-sm transition"
              >
                {t.viewBlueprint} <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-indigo-200">
            <span>Council Workflow Progress</span>
            <span className="font-mono font-bold text-[#FFAA00]">{progressPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#FFAA00] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm font-semibold text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Two-Column Council Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <AgentActivityTimeline steps={steps} />
          <RoundComparison rounds={rounds} />
        </div>

        <div className="lg:col-span-7 space-y-6">
          {rounds.length === 0 ? (
            <div className="rounded-2xl border border-[#ECE6D2] bg-white p-8 text-center space-y-2 shadow-xs">
              <div className="text-base font-bold text-[#21164F]">
                Agents are deliberating...
              </div>
              <p className="text-sm text-[#77758A]">
                Messages from Sutradhar, Karyakarta, and Nuksdaar will appear here as each stage completes.
              </p>
            </div>
          ) : (
            rounds.map((r) => <AgentMessageCard key={r.round} roundLog={r} />)
          )}
        </div>
      </div>
    </div>
  );
}
