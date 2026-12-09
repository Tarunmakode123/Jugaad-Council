"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import {
  SarvamLanguageCode,
  splitTextIntoChunks,
  VoiceAgentId,
} from "@/lib/sarvam-voices";
import {
  CouncilRoundLog,
  EventInput,
  KaryakartaOutput,
  PlanRecord,
  SutradharOutput,
} from "@/lib/types";
import {
  base64ToBlobUrl,
  speakWithBrowserTtsFallback,
} from "@/lib/voice-fallback";
import { AgentActivityTimeline, TimelineStep } from "./AgentActivityTimeline";
import { AgentMessageCard } from "./AgentMessageCard";
import { CouncilStage } from "./CouncilStage";
import { RoundComparison } from "./RoundComparison";

export interface LivePartialRound {
  round: number;
  sutradhar?: SutradharOutput;
  karyakarta?: KaryakartaOutput;
}

interface CouncilRoomViewProps {
  input: EventInput;
  steps: TimelineStep[];
  currentRound: number;
  rounds: CouncilRoundLog[];
  livePartialRound?: LivePartialRound | null;
  completedPlan: PlanRecord | null;
  errorMsg: string | null;
  onViewBlueprint: () => void;
  onLoadSample?: () => void;
}

interface DebateUtterance {
  round: number;
  agent: VoiceAgentId;
  agentLabel: string;
  text: string;
}

export function CouncilRoomView({
  input,
  steps,
  currentRound,
  rounds,
  livePartialRound,
  completedPlan,
  errorMsg,
  onViewBlueprint,
  onLoadSample,
}: CouncilRoomViewProps) {
  const { language, t } = useLanguage();
  const ttsLang: SarvamLanguageCode = language === "hi" ? "hi-IN" : "en-IN";
  const [selectedAgent, setSelectedAgent] = useState<VoiceAgentId | "all">("all");

  const [playbackState, setPlaybackState] = useState<
    "idle" | "loading" | "playing" | "paused"
  >("idle");
  const [activeUtterance, setActiveUtterance] = useState<{
    agentLabel: string;
    round: number;
  } | null>(null);
  const [ttsEngineLabel, setTtsEngineLabel] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const cancelledRef = useRef(false);
  const fallbackStopRef = useRef<(() => void) | null>(null);
  const queueIndexRef = useRef(0);

  const completedCount = steps.filter((s) => s.status === "completed").length;
  const progressPct = completedPlan
    ? 100
    : Math.round((completedCount / steps.length) * 100);

  const utterances = useMemo<DebateUtterance[]>(() => {
    const list: DebateUtterance[] = [];
    for (const r of rounds) {
      for (const chunk of splitTextIntoChunks(r.sutradhar.brief_to_workhorse)) {
        list.push({
          round: r.round,
          agent: "sutradhar",
          agentLabel: "Sutradhar",
          text: chunk,
        });
      }
      const kText = `Karyakarta planned ${r.karyakarta.schedule.length} schedule blocks with an estimated budget of ${r.karyakarta.budget.total} rupees and ${r.karyakarta.checklist.length} checklist items.`;
      for (const chunk of splitTextIntoChunks(kText)) {
        list.push({
          round: r.round,
          agent: "karyakarta",
          agentLabel: "Karyakarta",
          text: chunk,
        });
      }
      const nText = r.nuksdaar.approved
        ? `Nuksdaar approved Round ${r.round}. All deterministic checks passed.`
        : `Nuksdaar objected: ${r.nuksdaar.objections.map((o) => o.issue).join(". ")}`;
      for (const chunk of splitTextIntoChunks(nText)) {
        list.push({
          round: r.round,
          agent: "nuksdaar",
          agentLabel: "Nuksdaar",
          text: chunk,
        });
      }
    }
    return list;
  }, [rounds]);

  const stopAllAudio = () => {
    cancelledRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    fallbackStopRef.current?.();
    fallbackStopRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaybackState("idle");
    setActiveUtterance(null);
  };

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      stopAllAudio();
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, []);

  const playFromIndex = async (startIndex: number) => {
    if (utterances.length === 0) return;
    cancelledRef.current = false;
    setTtsError(null);

    for (let i = startIndex; i < utterances.length; i++) {
      if (cancelledRef.current) return;
      queueIndexRef.current = i;
      const item = utterances[i];
      setActiveUtterance({ agentLabel: item.agentLabel, round: item.round });

      const cacheKey = `${item.agent}:${ttsLang}:${item.text}`;
      let blobUrl = audioCacheRef.current.get(cacheKey);
      let useFallback = false;

      if (!blobUrl) {
        setPlaybackState("loading");
        try {
          const res = await fetch("/api/voice/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: item.text,
              languageCode: ttsLang,
              agent: item.agent,
            }),
          });
          const data = (await res.json()) as {
            audioBase64?: string;
            mimeType?: string;
            fallback?: boolean;
            error?: string;
          };
          if (!res.ok || !data.audioBase64) {
            if (data.fallback) {
              useFallback = true;
            } else {
              throw new Error(data.error ?? "TTS request failed");
            }
          } else {
            blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType ?? "audio/wav");
            audioCacheRef.current.set(cacheKey, blobUrl);
            setTtsEngineLabel("Sarvam Bulbul v4 Flash");
          }
        } catch {
          useFallback = true;
        }
      } else {
        setTtsEngineLabel("Sarvam Bulbul v4 Flash (Cached)");
      }

      if (cancelledRef.current) return;

      if (useFallback) {
        setTtsEngineLabel("Browser SpeechSynthesis (Fallback)");
        setPlaybackState("playing");
        await new Promise<void>((resolve) => {
          const stop = speakWithBrowserTtsFallback(
            item.text,
            ttsLang,
            () => resolve(),
            () => {
              setTtsError("Browser speech synthesis failed.");
              resolve();
            }
          );
          fallbackStopRef.current = stop;
          if (!stop) resolve();
        });
      } else if (blobUrl) {
        setPlaybackState("playing");
        await new Promise<void>((resolve) => {
          const audio = new Audio(blobUrl);
          audioRef.current = audio;
          audio.onended = () => resolve();
          audio.onerror = () => {
            setTtsError("Audio playback failed.");
            resolve();
          };
          void audio.play().catch(() => resolve());
        });
      }
    }

    if (!cancelledRef.current) {
      setPlaybackState("idle");
      setActiveUtterance(null);
      queueIndexRef.current = 0;
    }
  };

  const handlePlay = () => {
    stopAllAudio();
    queueIndexRef.current = 0;
    void playFromIndex(0);
  };

  const handlePause = () => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setPlaybackState("paused");
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
      setPlaybackState("paused");
    }
  };

  const handleResume = () => {
    if (audioRef.current && audioRef.current.paused) {
      void audioRef.current.play();
      setPlaybackState("playing");
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
      setPlaybackState("playing");
    }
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
                      <CheckCircle2 className="h-3.5 w-3.5" /> {t.councilApproved}
                    </>
                  ) : completedPlan.status === "sample" ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> {t.sampleBadge}
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> {t.notApproved}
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

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 w-full lg:w-auto">
            {rounds.length > 0 && (
              <div className="w-full sm:w-auto flex flex-wrap items-center justify-center sm:justify-start gap-1.5 rounded-xl bg-white/10 border border-white/15 p-1.5">
                {playbackState === "idle" ? (
                  <button
                    type="button"
                    onClick={handlePlay}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    <Volume2 className="h-4 w-4 text-[#FFAA00]" /> {t.hearDebate}
                  </button>
                ) : (
                  <>
                    {playbackState === "loading" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#F4D96A]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading audio...
                      </span>
                    ) : playbackState === "playing" ? (
                      <button
                        type="button"
                        onClick={handlePause}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
                      >
                        <Pause className="h-3.5 w-3.5 text-[#FFAA00]" /> Pause
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResume}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
                      >
                        <Play className="h-3.5 w-3.5 text-[#FFAA00]" /> Resume
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={stopAllAudio}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-white/10"
                    >
                      <Square className="h-3 w-3 fill-current" /> Stop
                    </button>

                    <button
                      type="button"
                      onClick={handlePlay}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-white/10"
                      title="Replay from start"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Replay
                    </button>
                  </>
                )}
              </div>
            )}

            {completedPlan && (
              <button
                type="button"
                onClick={onViewBlueprint}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFAA00] hover:bg-[#f5b638] text-[#171039] font-bold px-5 py-3 sm:py-2.5 text-sm shadow-sm transition"
              >
                {t.viewBlueprint} <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Active Speaker / Engine Indicator */}
        {(activeUtterance || ttsEngineLabel || ttsError) && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#21164F] border border-white/10 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[#FFAA00]" />
              {activeUtterance ? (
                <span>
                  Speaking:{" "}
                  <strong className="text-[#FFAA00]">
                    {activeUtterance.agentLabel}
                  </strong>{" "}
                  (Round {activeUtterance.round})
                </span>
              ) : (
                <span className="text-rose-300">{ttsError}</span>
              )}
            </div>
            {ttsEngineLabel && (
              <span className="text-indigo-200 font-medium">{ttsEngineLabel}</span>
            )}
          </div>
        )}

        {/* Overall Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-indigo-200">
            <span>{t.workflowProgress}</span>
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
        <div className="rounded-2xl bg-rose-50 border border-rose-300 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm font-semibold text-rose-800">
            {errorMsg}
          </div>
          {onLoadSample && (
            <button
              type="button"
              onClick={onLoadSample}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFAA00] hover:bg-[#f5b638] px-4 py-2 text-xs font-bold text-[#171039] transition"
            >
              <Sparkles className="h-3.5 w-3.5" /> Load Sample Plan
            </button>
          )}
        </div>
      )}

      {/* Interactive 3-Seat Council Table */}
      <CouncilStage
        steps={steps}
        selectedAgent={selectedAgent}
        onSelectAgent={setSelectedAgent}
        isComplete={Boolean(completedPlan)}
      />

      {/* Two-Column Council Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <AgentActivityTimeline steps={steps} />
          <RoundComparison rounds={rounds} />
        </div>

        <div className="lg:col-span-7 space-y-6">
          {rounds.map((r) => (
            <AgentMessageCard
              key={r.round}
              roundLog={r}
              filterAgent={selectedAgent}
            />
          ))}

          {livePartialRound && !completedPlan && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-[#FFAA00] text-[#171039] px-3 py-1 text-xs font-bold">
                  Round {livePartialRound.round} (Live)
                </span>
                <div className="h-px flex-1 bg-[#ECE6D2]" />
              </div>

              {livePartialRound.sutradhar && (
                <div className="rounded-2xl border border-[#ECE6D2] border-l-4 border-l-[#FFAA00] bg-white p-5 shadow-xs">
                  <div className="text-xs font-extrabold tracking-wider text-[#21164F] mb-2">
                    SUTRADHAR (सूत्रधार) — STRATEGY READY
                  </div>
                  <p className="text-sm text-[#21164F] leading-relaxed">
                    {livePartialRound.sutradhar.brief_to_workhorse}
                  </p>
                </div>
              )}

              {livePartialRound.karyakarta && (
                <div className="rounded-2xl border border-[#ECE6D2] border-l-4 border-l-[#21164F] bg-white p-5 shadow-xs">
                  <div className="text-xs font-extrabold tracking-wider text-[#21164F] mb-2">
                    KARYAKARTA (कार्यकर्ता) — DRAFT READY
                  </div>
                  <p className="text-sm text-[#21164F] leading-relaxed">
                    Prepared {livePartialRound.karyakarta.schedule.length} schedule blocks &amp;{" "}
                    {livePartialRound.karyakarta.checklist.length} checklist items. Sending to Nuksdaar for validation...
                  </p>
                </div>
              )}
            </div>
          )}

          {rounds.length === 0 && !livePartialRound && (
            <div className="rounded-2xl border border-[#ECE6D2] bg-white p-8 text-center space-y-2 shadow-xs">
              <div className="text-base font-bold text-[#21164F]">
                {t.deliberating}
              </div>
              <p className="text-sm text-[#77758A]">
                {t.deliberatingSub}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
