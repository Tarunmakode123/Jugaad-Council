"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  Flame,
  GraduationCap,
  Home,
  IndianRupee,
  Laptop,
  MapPin,
  Mic,
  MicOff,
  PartyPopper,
  Sparkles,
  Trees,
  Users,
} from "lucide-react";
import {
  estimateBaselineCostInr,
  formatInr,
  inferCityTier,
  lookupRateCard,
} from "@/lib/rate-card";
import {
  CityTier,
  EventInput,
  EventSetting,
  EventType,
  RateCardEntry,
} from "@/lib/types";

interface EventBriefFormProps {
  input: EventInput;
  onChange: (next: EventInput) => void;
  rateCard: RateCardEntry[];
  onOpenRateCard: () => void;
  onConvene: () => void;
  onPreChallenge: () => void;
  loading: boolean;
  errorMsg: string | null;
}

const EVENT_TYPE_OPTIONS: {
  value: EventType;
  label: string;
  icon: typeof GraduationCap;
}[] = [
  { value: "College Fest", label: "College Fest", icon: GraduationCap },
  { value: "Tech Workshop", label: "Workshop", icon: Laptop },
  { value: "Birthday Party", label: "Birthday", icon: PartyPopper },
  { value: "Wedding / Sangeet", label: "Wedding Function", icon: Sparkles },
  { value: "Corporate Meetup", label: "Corporate Event", icon: Building2 },
  { value: "House Party", label: "Other", icon: Home },
];

export function EventBriefForm({
  input,
  onChange,
  rateCard,
  onOpenRateCard,
  onConvene,
  onPreChallenge,
  loading,
  errorMsg,
}: EventBriefFormProps) {
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const activeRateEntry = lookupRateCard(rateCard, input.eventType, input.cityTier);
  const benchmarkInr = estimateBaselineCostInr(input, activeRateEntry);
  const budgetDiff = input.budgetInr - benchmarkInr;
  const isUnderBenchmark = budgetDiff < 0;
  const fillPct = Math.min(100, Math.round((input.budgetInr / Math.max(1, benchmarkInr)) * 100));

  const isFormValid =
    Boolean(input.date) &&
    input.city.trim().length >= 2 &&
    input.budgetInr >= 1000 &&
    input.guests >= 5;

  const handleVoiceInput = () => {
    if (typeof window === "undefined") return;
    setVoiceError(null);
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
      setVoiceError("Voice input requires Chrome or Edge Web Speech API.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setListening(true);
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      onChange({
        ...input,
        notes: input.notes ? `${input.notes} ${transcript}` : transcript,
      });
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || loading) return;
    onConvene();
  };

  const notesLength = (input.notes ?? "").length;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#ECE6D2] bg-white p-6 sm:p-8 shadow-sm space-y-7"
    >
      <div className="border-b border-[#ECE6D2] pb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#21164F] tracking-tight">
            Let&apos;s set the stage.
          </h2>
          <p className="text-sm text-[#77758A] mt-1.5 leading-relaxed">
            Tell the Council what you&apos;re planning. Nuksdaar will challenge unrealistic assumptions before the planning begins.
          </p>
        </div>
        <button
          type="button"
          onClick={onPreChallenge}
          disabled={!isFormValid || loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] hover:bg-amber-50 px-3.5 py-2 text-xs font-semibold text-[#21164F] transition disabled:opacity-50"
        >
          <Flame className="h-4 w-4 text-[#FFAA00]" />
          Quick Input Check
        </button>
      </div>

      {/* Group 1 — Event Details */}
      <div className="space-y-4">
        <div className="text-sm font-bold text-[#21164F]">
          1. Event Details
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {EVENT_TYPE_OPTIONS.map(({ value, label, icon: Icon }) => {
            const selected = input.eventType === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onChange({ ...input, eventType: value })}
                className={`relative flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  selected
                    ? "border-[#21164F] bg-[#21164F] text-white ring-2 ring-[#FFAA00]/60 shadow-sm"
                    : "border-[#ECE6D2] bg-[#FFFDF4] text-[#21164F] hover:border-[#FFAA00]"
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    selected ? "text-[#FFAA00]" : "text-[#77758A]"
                  }`}
                />
                <span className="text-xs sm:text-sm font-semibold leading-snug">
                  {label}
                </span>
                {selected && (
                  <span className="ml-auto h-4 w-4 rounded-full bg-[#FFAA00] text-[#171039] flex items-center justify-center shrink-0">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
          <label className="block">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#21164F] mb-2">
              <Calendar className="h-4 w-4 text-[#77758A]" /> Event Date
            </span>
            <input
              type="date"
              required
              value={input.date}
              onChange={(e) => onChange({ ...input, date: e.target.value })}
              className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3 text-sm font-medium text-[#21164F] focus:border-[#21164F] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#21164F] mb-2">
              <MapPin className="h-4 w-4 text-[#77758A]" /> City
            </span>
            <input
              type="text"
              required
              value={input.city}
              onChange={(e) => {
                const city = e.target.value;
                onChange({ ...input, city, cityTier: inferCityTier(city) });
              }}
              placeholder="e.g. Pune, Jaipur, Mumbai"
              className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3 text-sm font-medium text-[#21164F] focus:border-[#21164F] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Group 2 — Scale & Budget */}
      <div className="space-y-4 pt-5 border-t border-[#ECE6D2]">
        <div className="text-sm font-bold text-[#21164F]">
          2. Scale &amp; Budget
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <label className="block">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#21164F] mb-2">
              <IndianRupee className="h-4 w-4 text-[#77758A]" /> Budget Cap (INR)
            </span>
            <input
              type="number"
              required
              min={1000}
              step={500}
              value={input.budgetInr}
              onChange={(e) =>
                onChange({ ...input, budgetInr: Math.max(0, Number(e.target.value)) })
              }
              className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3 text-sm font-mono font-bold text-[#21164F] focus:border-[#21164F] focus:bg-white focus:outline-none"
            />
            <span className="block text-xs font-semibold text-[#21164F]/75 mt-1.5">
              {formatInr(input.budgetInr)}
            </span>
          </label>

          <label className="block">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#21164F] mb-2">
              <Users className="h-4 w-4 text-[#77758A]" /> Expected Guests
            </span>
            <input
              type="number"
              required
              min={5}
              value={input.guests}
              onChange={(e) =>
                onChange({ ...input, guests: Math.max(1, Number(e.target.value)) })
              }
              className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3 text-sm font-mono font-bold text-[#21164F] focus:border-[#21164F] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#21164F] block mb-2">
              City Tier
            </span>
            <select
              value={input.cityTier}
              onChange={(e) =>
                onChange({ ...input, cityTier: e.target.value as CityTier })
              }
              className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3 text-sm font-medium text-[#21164F] focus:border-[#21164F] focus:bg-white focus:outline-none"
            >
              <option value="Tier 1">Tier 1 (Metro)</option>
              <option value="Tier 2">Tier 2</option>
              <option value="Tier 3">Tier 3</option>
            </select>
          </label>
        </div>

        <p className="text-xs text-[#77758A]">
          Your budget is the maximum spending limit, not a spending target.
        </p>

        {/* Budget Benchmark Comparison Card */}
        <div className="rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div>
              <span className="block text-xs text-[#77758A]">Estimated Benchmark</span>
              <span className="text-base font-mono font-bold text-[#21164F]">
                {formatInr(benchmarkInr)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#77758A]">Your Budget Cap</span>
              <span className="text-base font-mono font-bold text-[#21164F]">
                {formatInr(input.budgetInr)}
              </span>
            </div>
            <div className="sm:text-right">
              <span className="block text-xs text-[#77758A]">Difference</span>
              <span
                className={`text-sm font-mono font-bold ${
                  isUnderBenchmark ? "text-amber-700" : "text-emerald-700"
                }`}
              >
                {isUnderBenchmark
                  ? `-${formatInr(Math.abs(budgetDiff))} below`
                  : `+${formatInr(budgetDiff)} headroom`}
              </span>
            </div>
          </div>

          <div className="h-2.5 w-full rounded-full bg-[#ECE6D2] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isUnderBenchmark ? "bg-[#FFAA00]" : "bg-emerald-600"
              }`}
              style={{ width: `${fillPct}%` }}
            />
          </div>

          {isUnderBenchmark && (
            <div className="flex items-start gap-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#FFAA00]" />
              <span>
                Your cap is below the estimated {input.cityTier} benchmark. Nuksdaar may challenge catering or venue costs unless you adjust assumptions.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#77758A]">
            <span>Rate-card values are editable planning estimates, not vendor quotes.</span>
            <button
              type="button"
              onClick={onOpenRateCard}
              className="font-bold text-[#21164F] underline decoration-[#FFAA00] underline-offset-2 hover:text-[#171039]"
            >
              Edit Rate Card
            </button>
          </div>
        </div>
      </div>

      {/* Group 3 — Venue & Environment */}
      <div className="space-y-4 pt-5 border-t border-[#ECE6D2]">
        <div className="text-sm font-bold text-[#21164F]">
          3. Venue &amp; Environment
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
          <div>
            <span className="text-xs font-semibold text-[#21164F] block mb-2">
              Setting
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { value: "indoor", label: "Indoor", icon: Building2 },
                  { value: "outdoor", label: "Outdoor", icon: Trees },
                  { value: "mixed", label: "Mixed", icon: Sparkles },
                ] as const
              ).map(({ value, label, icon: Icon }) => {
                const active = input.setting === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChange({ ...input, setting: value as EventSetting })}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-3 px-2.5 text-xs sm:text-sm font-semibold transition ${
                      active
                        ? "border-[#21164F] bg-[#21164F] text-white shadow-xs"
                        : "border-[#ECE6D2] bg-[#FFFDF4] text-[#21164F] hover:border-[#FFAA00]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-[#FFAA00]" : "text-[#77758A]"}`} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[#21164F] block mb-2">
              Venue Capacity (Optional)
            </span>
            <input
              type="number"
              min={0}
              value={input.venueCapacity ?? ""}
              onChange={(e) =>
                onChange({
                  ...input,
                  venueCapacity: e.target.value ? Number(e.target.value) : null,
                })
              }
              placeholder="Leave blank if unknown"
              className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3 text-sm font-mono text-[#21164F] focus:border-[#21164F] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Group 4 — Special Instructions */}
      <div className="space-y-3 pt-5 border-t border-[#ECE6D2]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#21164F]">
            4. Special Instructions
          </span>
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
              listening
                ? "bg-rose-600 text-white border-rose-700 animate-pulse"
                : "bg-[#FFFDF4] text-[#21164F] border-[#ECE6D2] hover:border-[#FFAA00]"
            }`}
          >
            {listening ? (
              <>
                <MicOff className="h-3.5 w-3.5" /> Listening...
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5 text-[#FFAA00]" /> Voice Brief (EN/Hinglish)
              </>
            )}
          </button>
        </div>

        <textarea
          rows={4}
          maxLength={600}
          value={input.notes ?? ""}
          onChange={(e) => onChange({ ...input, notes: e.target.value })}
          placeholder="Tell the Council about your event vision, activities, food preferences, special requirements, or anything it should consider..."
          className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3.5 text-sm text-[#21164F] leading-relaxed placeholder:text-[#77758A]/75 focus:border-[#21164F] focus:bg-white focus:outline-none"
        />
        <div className="flex items-center justify-between text-xs text-[#77758A]">
          <span>{voiceError ?? "Supports English and Hinglish instructions."}</span>
          <span className="font-mono">{notesLength} / 600</span>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm font-semibold text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Prominent Primary CTA */}
      <div className="pt-2 space-y-2.5">
        <button
          type="submit"
          disabled={!isFormValid || loading}
          className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#21164F] hover:bg-[#171039] active:scale-[0.99] text-[#FFAA00] font-bold px-6 py-4 text-base shadow-lg transition disabled:opacity-50"
        >
          <span>{loading ? "Convening the Council..." : "Convene the Council"}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
        <p className="text-center text-xs text-[#77758A]">
          Let the agents challenge, plan, and stress-test your event.
        </p>
      </div>
    </form>
  );
}
