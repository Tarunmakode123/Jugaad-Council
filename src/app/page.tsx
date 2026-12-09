"use client";

import { useEffect, useState } from "react";
import { EventBlueprint } from "@/components/blueprint/EventBlueprint";
import { TimelineStep } from "@/components/council/AgentActivityTimeline";
import {
  CouncilRoomView,
  LivePartialRound,
} from "@/components/council/CouncilRoomView";
import { ComparisonSection } from "@/components/home/ComparisonSection";
import { CouncilPreview } from "@/components/home/CouncilPreview";
import { EventBriefForm } from "@/components/home/EventBriefForm";
import { EventShowcaseSection } from "@/components/home/EventShowcaseSection";
import { HeroSection } from "@/components/home/HeroSection";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HowItWorksModal } from "@/components/shared/HowItWorksModal";
import { useLanguage } from "@/components/shared/LanguageContext";
import { PromptsModal } from "@/components/shared/PromptsModal";
import { RateCardModal } from "@/components/shared/RateCardModal";
import { SavedPlansModal } from "@/components/shared/SavedPlansModal";
import { VoiceChatDrawer } from "@/components/shared/VoiceChatDrawer";
import type { CouncilStreamEvent } from "@/lib/agents";
import { DEFAULT_RATE_CARD } from "@/lib/rate-card";
import { buildSamplePlanRecord } from "@/lib/sample-plan";
import {
  CouncilRoundLog,
  EventInput,
  NuksdaarOutput,
  PlanRecord,
  RateCardEntry,
} from "@/lib/types";

const RATE_CARD_STORAGE_KEY = "jugaad_council_rate_card_v1";

const INITIAL_EVENT_INPUT: EventInput = {
  eventType: "College Fest",
  date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  budgetInr: 50000,
  guests: 50,
  city: "",
  cityTier: "Tier 1",
  setting: "indoor",
  venueCapacity: null,
  notes: "",
};

const INITIAL_STEPS: TimelineStep[] = [
  { id: "input_challenge", label: "Nuksdaar reviews the event brief", status: "waiting" },
  { id: "sutradhar", label: "Sutradhar creates the task strategy", status: "waiting" },
  { id: "karyakarta", label: "Karyakarta prepares the initial event plan", status: "waiting" },
  { id: "validators", label: "Deterministic validators inspect the plan", status: "waiting" },
  { id: "nuksdaar", label: "Nuksdaar challenges the plan", status: "waiting" },
  { id: "revision", label: "Karyakarta revises the plan if necessary", status: "waiting" },
  { id: "approval", label: "The Council approves the final plan", status: "waiting" },
];

export default function HomePage() {
  const [input, setInput] = useState<EventInput>(INITIAL_EVENT_INPUT);
  const [rateCard, setRateCard] = useState<RateCardEntry[]>(DEFAULT_RATE_CARD);
  const [rateCardOpen, setRateCardOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [promptsOpen, setPromptsOpen] = useState(false);
  const [savedPlansOpen, setSavedPlansOpen] = useState(false);
  const { language } = useLanguage();

  const [view, setView] = useState<"form" | "council" | "blueprint">("form");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [challengeResult, setChallengeResult] = useState<NuksdaarOutput | null>(null);

  const [steps, setSteps] = useState<TimelineStep[]>(INITIAL_STEPS);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [rounds, setRounds] = useState<CouncilRoundLog[]>([]);
  const [livePartialRound, setLivePartialRound] =
    useState<LivePartialRound | null>(null);
  const [completedPlan, setCompletedPlan] = useState<PlanRecord | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RATE_CARD_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as RateCardEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          queueMicrotask(() => setRateCard(parsed));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleRateCardChange = (next: RateCardEntry[]) => {
    setRateCard(next);
    try {
      localStorage.setItem(RATE_CARD_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handlePreChallenge = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: { ...input, language }, rateCard }),
      });
      const data = (await res.json()) as NuksdaarOutput & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Input challenge failed");
      setChallengeResult(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Input challenge failed");
    } finally {
      setLoading(false);
    }
  };

  const handleConveneCouncil = async () => {
    setErrorMsg(null);
    setLoading(true);
    setChallengeResult(null);
    setRounds([]);
    setLivePartialRound(null);
    setCompletedPlan(null);
    setCurrentRound(1);
    setSteps(INITIAL_STEPS.map((s) => ({ ...s, status: "waiting" })));
    setView("council");

    try {
      const res = await fetch("/api/council?stream=1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: { ...input, language }, rateCard }),
      });
      if (!res.ok || !res.body) {
        throw new Error("Failed to connect to Council stream.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const ev = JSON.parse(line) as CouncilStreamEvent;

          if (ev.type === "stage") {
            setCurrentRound(ev.round);
            setSteps((prev) =>
              prev.map((step) => {
                if (ev.round > 1 && ev.stage === "karyakarta" && step.id === "revision") {
                  return { ...step, status: ev.status };
                }
                if (step.id === ev.stage) {
                  return { ...step, status: ev.status };
                }
                return step;
              })
            );
          } else if (ev.type === "sutradhar") {
            setLivePartialRound({ round: ev.round, sutradhar: ev.payload });
          } else if (ev.type === "karyakarta") {
            setLivePartialRound((prev) => ({
              round: ev.round,
              sutradhar: prev?.sutradhar,
              karyakarta: ev.payload,
            }));
          } else if (ev.type === "round") {
            setLivePartialRound(null);
            setRounds((prev) => [...prev, ev.payload]);
          } else if (ev.type === "complete") {
            setCompletedPlan(ev.payload);
            setSteps((prev) =>
              prev.map((step) =>
                step.status === "waiting"
                  ? { ...step, status: "completed" }
                  : step
              )
            );
          } else if (ev.type === "error") {
            setErrorMsg(ev.message);
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Council failed";
      const isNet = /network error|failed to fetch|aborted/i.test(msg);
      setErrorMsg(
        isNet
          ? "Connection timed out during Council debate. Please retry or click Load Sample Plan."
          : msg
      );
      setSteps((prev) =>
        prev.map((step) =>
          step.status === "working" ? { ...step, status: "failed" } : step
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = () => {
    const sample = buildSamplePlanRecord();
    setErrorMsg(null);
    setChallengeResult(null);
    setRounds(sample.rounds);
    setCurrentRound(sample.rounds.length);
    setCompletedPlan(sample);
    setSteps(INITIAL_STEPS.map((s) => ({ ...s, status: "completed" })));
    setView("blueprint");
  };

  const handleReset = () => {
    setView("form");
    setCompletedPlan(null);
    setRounds([]);
    setChallengeResult(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onOpenRateCard={() => setRateCardOpen(true)}
        onLoadSample={handleLoadSample}
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
        onOpenPrompts={() => setPromptsOpen(true)}
        onOpenSavedPlans={() => setSavedPlansOpen(true)}
        onResetHome={handleReset}
      />

      <main className="flex-1">
        {view === "form" && (
          <>
            <HeroSection
              onStartPlanning={() =>
                document
                  .getElementById("planner")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              onLoadSample={handleLoadSample}
            />
            <ComparisonSection />
            <div id="planner" className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#ECE6D2] pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B47800]">
                    Interactive Council Studio
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#21164F] mt-1">
                    Configure Your Event Brief
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#77758A]">
                  Input Challenge • 3-Round Agent Debate • 200-Trial Stress Test
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
                  <EventBriefForm
                    input={input}
                    onChange={setInput}
                    rateCard={rateCard}
                    onOpenRateCard={() => setRateCardOpen(true)}
                    onConvene={handleConveneCouncil}
                    onPreChallenge={handlePreChallenge}
                    loading={loading}
                    errorMsg={errorMsg}
                  />
                </div>
                <div className="lg:col-span-5">
                  <CouncilPreview
                    challengeResult={challengeResult}
                    onProceedAfterChallenge={handleConveneCouncil}
                    isSubmitting={loading}
                  />
                </div>
              </div>
            </div>
            <EventShowcaseSection
              onSelectPreset={(preset) =>
                setInput((prev) => ({ ...prev, ...preset }))
              }
            />
          </>
        )}

        {view === "council" && (
          <CouncilRoomView
            input={completedPlan?.input ?? input}
            steps={steps}
            currentRound={currentRound}
            rounds={rounds}
            livePartialRound={livePartialRound}
            completedPlan={completedPlan}
            errorMsg={errorMsg}
            onViewBlueprint={() => setView("blueprint")}
            onLoadSample={handleLoadSample}
          />
        )}

        {view === "blueprint" && completedPlan && (
          <EventBlueprint
            plan={completedPlan}
            onViewCouncil={() => setView("council")}
            onStartNew={handleReset}
          />
        )}
      </main>

      <Footer
        onOpenRateCard={() => setRateCardOpen(true)}
        onLoadSample={handleLoadSample}
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
      />

      <RateCardModal
        open={rateCardOpen}
        onClose={() => setRateCardOpen(false)}
        rateCard={rateCard}
        onChange={handleRateCardChange}
        activeEventType={input.eventType}
        activeCityTier={input.cityTier}
      />

      <HowItWorksModal
        open={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
      />

      <PromptsModal
        open={promptsOpen}
        onClose={() => setPromptsOpen(false)}
      />

      <SavedPlansModal
        open={savedPlansOpen}
        onClose={() => setSavedPlansOpen(false)}
      />

      <VoiceChatDrawer
        input={input}
        onApplyInput={(patch) => setInput((prev) => ({ ...prev, ...patch }))}
        plan={completedPlan}
      />
    </div>
  );
}
