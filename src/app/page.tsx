"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Flame,
  Loader2,
  Mic,
  MicOff,
  Settings2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CouncilRoom } from "@/components/CouncilRoom";
import { RateCardDrawer } from "@/components/RateCardDrawer";
import {
  DEFAULT_RATE_CARD,
  EVENT_TYPES,
  estimateBaselineCostInr,
  formatInr,
  inferCityTier,
  lookupRateCard,
} from "@/lib/rate-card";
import { buildSamplePlanRecord, SAMPLE_EVENT_INPUT } from "@/lib/sample-plan";
import {
  CityTier,
  EventInput,
  EventSetting,
  EventType,
  NuksdaarOutput,
  PlanRecord,
  RateCardEntry,
} from "@/lib/types";

const RATE_CARD_STORAGE_KEY = "jugaad_council_rate_card_v1";

export default function HomePage() {
  const [input, setInput] = useState<EventInput>(SAMPLE_EVENT_INPUT);
  const [rateCard, setRateCard] = useState<RateCardEntry[]>(DEFAULT_RATE_CARD);
  const [rateCardOpen, setRateCardOpen] = useState(false);

  const [loadingStage, setLoadingStage] = useState<
    "idle" | "challenging" | "debating"
  >("idle");
  const [challengeResult, setChallengeResult] = useState<NuksdaarOutput | null>(
    null
  );
  const [activePlan, setActivePlan] = useState<PlanRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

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

  const activeRateEntry = lookupRateCard(
    rateCard,
    input.eventType,
    input.cityTier
  );
  const baselineEstimate = estimateBaselineCostInr(input, activeRateEntry);

  const handleVoiceInput = () => {
    if (typeof window === "undefined") return;
    interface SpeechRecognitionInstance {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg("Voice input requires Chrome/Edge Web Speech API.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setListening(true);
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setInput((prev) => ({
        ...prev,
        notes: prev.notes ? `${prev.notes} ${transcript}` : transcript,
      }));
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleRunChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoadingStage("challenging");
    try {
      const res = await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, rateCard }),
      });
      const data = (await res.json()) as NuksdaarOutput & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Challenge failed");
      setChallengeResult(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Challenge failed");
    } finally {
      setLoadingStage("idle");
    }
  };

  const handleStartCouncil = async (useSample = false) => {
    setErrorMsg(null);
    setLoadingStage("debating");
    setChallengeResult(null);
    try {
      const res = await fetch("/api/council", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, rateCard, useSample }),
      });
      const data = (await res.json()) as PlanRecord & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Council failed");
      setActivePlan(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Council failed");
    } finally {
      setLoadingStage("idle");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-2 w-full festive-border" />

      {/* Navbar */}
      <header className="bg-[#1A1446] text-white border-b border-amber-500/40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500 text-[#1A1446] flex items-center justify-center font-black text-xl shadow-md">
              ज
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-amber-300">
                Jugaad Council
              </h1>
              <p className="text-xs text-indigo-200 italic">
                Pehle bahas, phir party.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRateCardOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 text-xs font-bold text-amber-200 border border-amber-400/30 transition"
            >
              <Settings2 className="h-4 w-4" /> Rate Card (Est.)
            </button>
            <button
              type="button"
              onClick={() => {
                const sample = buildSamplePlanRecord();
                setActivePlan(sample);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 px-3 py-2 text-xs font-extrabold text-[#1A1446] transition"
            >
              <Sparkles className="h-4 w-4" /> Sample Plan
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8">
        {activePlan ? (
          <CouncilRoom plan={activePlan} onReset={() => setActivePlan(null)} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Event Form */}
            <form
              onSubmit={handleRunChallenge}
              className="lg:col-span-7 rounded-2xl border-2 border-amber-300 bg-white p-5 sm:p-6 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-amber-100 pb-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#1A1446]">
                    Convening the Council
                  </h2>
                  <p className="text-xs text-slate-600">
                    Nuksdaar challenges your inputs before Sutradhar &amp; Karyakarta plan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border transition ${
                    listening
                      ? "bg-rose-600 text-white border-rose-700 animate-pulse"
                      : "bg-amber-50 text-[#1A1446] border-amber-300 hover:bg-amber-100"
                  }`}
                >
                  {listening ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" /> Listening...
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" /> Voice Brief
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <label className="block">
                  <span className="text-xs font-bold text-slate-700">Event Type</span>
                  <select
                    value={input.eventType}
                    onChange={(e) =>
                      setInput({ ...input, eventType: e.target.value as EventType })
                    }
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm font-semibold text-[#1A1446]"
                  >
                    {EVENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-slate-700">Event Date</span>
                  <input
                    type="date"
                    required
                    value={input.date}
                    onChange={(e) => setInput({ ...input, date: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm font-semibold text-[#1A1446]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-slate-700">
                    Budget Cap (INR ₹)
                  </span>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={500}
                    value={input.budgetInr}
                    onChange={(e) =>
                      setInput({ ...input, budgetInr: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm font-mono font-bold text-[#1A1446]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-slate-700">Guests</span>
                  <input
                    type="number"
                    required
                    min={5}
                    value={input.guests}
                    onChange={(e) =>
                      setInput({ ...input, guests: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm font-mono font-bold text-[#1A1446]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-slate-700">City</span>
                  <input
                    type="text"
                    required
                    value={input.city}
                    onChange={(e) => {
                      const city = e.target.value;
                      setInput({
                        ...input,
                        city,
                        cityTier: inferCityTier(city),
                      });
                    }}
                    placeholder="e.g. Pune, Jaipur, Mumbai"
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm font-semibold text-[#1A1446]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-slate-700">City Tier</span>
                  <select
                    value={input.cityTier}
                    onChange={(e) =>
                      setInput({ ...input, cityTier: e.target.value as CityTier })
                    }
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm font-semibold text-[#1A1446]"
                  >
                    <option value="Tier 1">Tier 1 (Metro)</option>
                    <option value="Tier 2">Tier 2</option>
                    <option value="Tier 3">Tier 3</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-slate-700">Setting</span>
                  <select
                    value={input.setting}
                    onChange={(e) =>
                      setInput({ ...input, setting: e.target.value as EventSetting })
                    }
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm font-semibold text-[#1A1446]"
                  >
                    <option value="indoor">Indoor</option>
                    <option value="outdoor">Outdoor (Lawn / Terrace)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-slate-700">
                    Venue Capacity (Optional)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={input.venueCapacity ?? ""}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        venueCapacity: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    placeholder="Leave blank if unknown"
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm font-mono text-[#1A1446]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-bold text-slate-700">
                  Special Notes (English / Hinglish)
                </span>
                <textarea
                  rows={2}
                  value={input.notes ?? ""}
                  onChange={(e) => setInput({ ...input, notes: e.target.value })}
                  placeholder="e.g. Evening sangeet + DJ, pure veg catering, 10 PM sound limit..."
                  className="mt-1 w-full rounded-xl border border-amber-200 bg-[#FFFDF5] px-3 py-2 text-sm text-[#1A1446]"
                />
              </label>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-700">
                  Rate Card Benchmark (<strong>Estimated</strong>):{" "}
                  <strong className="text-[#1A1446]">{formatInr(baselineEstimate)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setRateCardOpen(true)}
                  className="font-bold text-amber-800 underline hover:text-amber-950"
                >
                  Edit Rates
                </button>
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-rose-50 border border-rose-300 p-3 text-xs text-rose-800 font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={loadingStage !== "idle"}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1A1446] hover:bg-[#2D236B] text-amber-300 font-extrabold px-5 py-3 text-sm shadow-md transition disabled:opacity-60"
                >
                  {loadingStage === "challenging" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Nuksdaar Checking...
                    </>
                  ) : loadingStage === "debating" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Council Debating (Up to 3 Rounds)...
                    </>
                  ) : (
                    <>
                      <Flame className="h-4 w-4" /> Step 1: Challenge Inputs
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Right: Agent Trio Info + Input Challenge Panel */}
            <div className="lg:col-span-5 space-y-4">
              {challengeResult ? (
                <div className="rounded-2xl border-2 border-[#1A1446] bg-white p-5 shadow-md space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-[#1A1446]">
                      Nuksdaar&apos;s Input Challenge
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        challengeResult.approved
                          ? "bg-emerald-600 text-white"
                          : "bg-amber-500 text-[#1A1446]"
                      }`}
                    >
                      {challengeResult.approved ? "Viable" : "Warnings / Blockers"}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {challengeResult.code_checks.map((c, i) => (
                      <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-1">
                        <span className="font-bold text-slate-700">{c.rule}</span>
                        <span className={c.passed ? "text-emerald-700 font-semibold" : "text-rose-700 font-bold"}>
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
                          className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs"
                        >
                          <div className="font-bold text-rose-800 flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" /> {o.issue}
                          </div>
                          <div className="text-slate-600 mt-0.5">{o.fix_hint}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <button
                      type="button"
                      disabled={loadingStage !== "idle"}
                      onClick={() => handleStartCouncil(false)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1A1446] font-extrabold px-4 py-2.5 text-xs shadow-xs transition disabled:opacity-60"
                    >
                      {loadingStage === "debating" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Running Council...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="h-4 w-4" /> Proceed to Council Debate
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#1A1446] text-white p-5 shadow-md space-y-4">
                  <h3 className="text-base font-extrabold text-amber-300">
                    Meet the Agent Trio
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl bg-[#2D236B] p-3 border border-amber-400/20">
                      <div className="font-bold text-amber-300">1. Sutradhar (Mastermind)</div>
                      <p className="text-indigo-100 mt-0.5">
                        Decomposes your event into P0/P1/P2 tasks, owners, and timeline anchors.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#2D236B] p-3 border border-amber-400/20">
                      <div className="font-bold text-amber-300">2. Karyakarta (Workhorse)</div>
                      <p className="text-indigo-100 mt-0.5">
                        Drafts &amp; revises the schedule, INR budget split (never over cap), and checklist.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#2D236B] p-3 border border-amber-400/20">
                      <div className="font-bold text-amber-300">3. Nuksdaar (Devil&apos;s Advocate)</div>
                      <p className="text-indigo-100 mt-0.5">
                        Runs deterministic code validators + AI risk review for up to 3 rounds, then 200 simulated disruptions.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <RateCardDrawer
        open={rateCardOpen}
        onClose={() => setRateCardOpen(false)}
        rateCard={rateCard}
        onChange={handleRateCardChange}
        activeEventType={input.eventType}
        activeCityTier={input.cityTier}
      />
    </div>
  );
}
