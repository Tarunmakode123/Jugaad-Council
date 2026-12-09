"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  Flame,
  IndianRupee,
  Loader2,
  MapPin,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  Trees,
  Users,
  X,
} from "lucide-react";
import {
  BirthdayIcon,
  CollegeFestIcon,
  CorporateMeetupIcon,
  HousePartyIcon,
  TechWorkshopIcon,
  WeddingSangeetIcon,
} from "@/components/shared/CustomIcons";
import {
  pickSupportedRecorderMime,
  startBrowserSttFallback,
} from "@/lib/voice-fallback";
import {
  estimateBaselineCostInr,
  formatInr,
  inferCityTier,
  lookupRateCard,
} from "@/lib/rate-card";
import { useLanguage } from "@/components/shared/LanguageContext";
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
  icon: typeof CollegeFestIcon;
}[] = [
  { value: "College Fest", label: "College Fest", icon: CollegeFestIcon },
  { value: "Tech Workshop", label: "Workshop", icon: TechWorkshopIcon },
  { value: "Birthday Party", label: "Birthday", icon: BirthdayIcon },
  { value: "Wedding / Sangeet", label: "Wedding Function", icon: WeddingSangeetIcon },
  { value: "Corporate Meetup", label: "Corporate Event", icon: CorporateMeetupIcon },
  { value: "House Party", label: "Other", icon: HousePartyIcon },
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
  const [voiceState, setVoiceState] = useState<
    "idle" | "recording" | "transcribing" | "fallback" | "error"
  >("idle");
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceStatusMsg, setVoiceStatusMsg] = useState<string | null>(null);
  const [voiceEngineLabel, setVoiceEngineLabel] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cancelFlagRef = useRef(false);
  const lastBlobRef = useRef<Blob | null>(null);
  const fallbackStopRef = useRef<(() => void) | null>(null);

  const { language, t } = useLanguage();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      fallbackStopRef.current?.();
    };
  }, []);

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

  const cleanupMedia = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    recorderRef.current = null;
  };

  const runBrowserFallback = () => {
    setVoiceState("fallback");
    setVoiceEngineLabel("Browser SpeechRecognition (Fallback)");
    setVoiceStatusMsg("Sarvam STT unavailable — listening via browser fallback...");
    fallbackStopRef.current = startBrowserSttFallback(
      language === "hi" ? "hi-IN" : "en-IN",
      (transcript) => {
        onChange({
          ...input,
          notes: input.notes ? `${input.notes} ${transcript}` : transcript,
        });
        setVoiceStatusMsg("Transcribed via browser fallback. You can edit below.");
      },
      (err) => {
        setVoiceState("error");
        setVoiceStatusMsg(err);
      },
      () => {
        setVoiceState((prev) => (prev === "fallback" ? "idle" : prev));
      }
    );
  };

  const transcribeBlob = async (blob: Blob) => {
    if (blob.size === 0) {
      setVoiceState("error");
      setVoiceStatusMsg("Recording was empty. Please try again.");
      return;
    }
    lastBlobRef.current = blob;
    setVoiceState("transcribing");
    setVoiceStatusMsg("Transcribing with Sarvam Saaras v4 (codemix)...");

    try {
      const form = new FormData();
      const ext = blob.type.includes("mp4")
        ? "mp4"
        : blob.type.includes("ogg")
          ? "ogg"
          : blob.type.includes("wav")
            ? "wav"
            : "webm";
      form.append("file", blob, `voice-brief.${ext}`);

      const res = await fetch("/api/voice/stt", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as {
        transcript?: string;
        error?: string;
        fallback?: boolean;
        engine?: string;
      };

      if (!res.ok) {
        if (data.fallback) {
          runBrowserFallback();
          return;
        }
        throw new Error(data.error ?? "Transcription failed");
      }

      const transcript = (data.transcript ?? "").trim();
      if (!transcript) {
        setVoiceState("error");
        setVoiceStatusMsg("No speech detected. Please try again.");
        return;
      }

      onChange({
        ...input,
        notes: input.notes ? `${input.notes} ${transcript}` : transcript,
      });
      setVoiceEngineLabel("Sarvam AI (saaras:v4 codemix)");
      setVoiceStatusMsg("Transcript added. You can edit it below.");
      setVoiceState("idle");
    } catch (err) {
      setVoiceState("error");
      setVoiceStatusMsg(err instanceof Error ? err.message : "STT failed");
    }
  };

  const handleStartRecording = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      runBrowserFallback();
      return;
    }

    setVoiceStatusMsg(null);
    setVoiceEngineLabel(null);
    cancelFlagRef.current = false;
    chunksRef.current = [];
    setRecordSeconds(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickSupportedRecorderMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const rawMime = recorder.mimeType || mimeType || "audio/webm";
        const cleanMime = rawMime.split(";")[0].trim() || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: cleanMime });
        cleanupMedia();
        if (!cancelFlagRef.current) {
          void transcribeBlob(blob);
        }
      };

      recorderRef.current = recorder;
      recorder.start(250);
      setVoiceState("recording");

      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          const next = prev + 1;
          if (next >= 30) {
            recorder.stop();
          }
          return next;
        });
      }, 1000);
    } catch (err) {
      cleanupMedia();
      const denied =
        err instanceof DOMException &&
        (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");
      setVoiceState("error");
      setVoiceStatusMsg(
        denied
          ? "Microphone permission denied. Please allow mic access or type below."
          : "Could not access microphone."
      );
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  };

  const handleCancelRecording = () => {
    cancelFlagRef.current = true;
    fallbackStopRef.current?.();
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    } else {
      cleanupMedia();
    }
    setRecordSeconds(0);
    setVoiceState("idle");
    setVoiceStatusMsg("Recording cancelled.");
  };

  const handleRetryStt = () => {
    if (lastBlobRef.current) {
      void transcribeBlob(lastBlobRef.current);
    } else {
      void handleStartRecording();
    }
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
      className="rounded-2xl border border-[#ECE6D2] bg-white p-4 sm:p-8 shadow-sm space-y-6 sm:space-y-7"
    >
      <div className="border-b border-[#ECE6D2] pb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#21164F] tracking-tight">
            {t.formTitle}
          </h2>
          <p className="text-sm text-[#77758A] mt-1.5 leading-relaxed">
            {t.formSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onPreChallenge}
          disabled={!isFormValid || loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] hover:bg-amber-50 px-3.5 py-2 text-xs font-semibold text-[#21164F] transition disabled:opacity-50"
        >
          <Flame className="h-4 w-4 text-[#FFAA00]" />
          {t.quickCheck}
        </button>
      </div>

      {/* Group 1 — Event Details */}
      <div className="space-y-4">
        <div className="text-sm font-bold text-[#21164F]">
          {t.group1}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
          {EVENT_TYPE_OPTIONS.map(({ value, label, icon: Icon }) => {
            const selected = input.eventType === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onChange({ ...input, eventType: value })}
                className={`relative flex items-center gap-2 sm:gap-3 rounded-xl border p-2.5 sm:p-3.5 text-left transition ${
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
              <Calendar className="h-4 w-4 text-[#77758A]" /> {t.eventDate}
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
              <MapPin className="h-4 w-4 text-[#77758A]" /> {t.city}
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
          {t.group2}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <label className="block">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#21164F] mb-2">
              <IndianRupee className="h-4 w-4 text-[#77758A]" /> {t.budgetCap}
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
              <Users className="h-4 w-4 text-[#77758A]" /> {t.expectedGuests}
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
              {t.cityTier}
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
          {t.budgetNote}
        </p>

        {/* Budget Benchmark Comparison Card */}
        <div className="rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div>
              <span className="block text-xs text-[#77758A]">{t.estBenchmark}</span>
              <span className="text-base font-mono font-bold text-[#21164F]">
                {formatInr(benchmarkInr)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#77758A]">{t.yourCap}</span>
              <span className="text-base font-mono font-bold text-[#21164F]">
                {formatInr(input.budgetInr)}
              </span>
            </div>
            <div className="sm:text-right">
              <span className="block text-xs text-[#77758A]">{t.difference}</span>
              <span
                className={`text-sm font-mono font-bold ${
                  isUnderBenchmark ? "text-amber-700" : "text-emerald-700"
                }`}
              >
                {isUnderBenchmark
                  ? `-${formatInr(Math.abs(budgetDiff))} ${t.belowBenchmark}`
                  : `+${formatInr(budgetDiff)} ${t.headroom}`}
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
            <span>{t.rateDisclaimer}</span>
            <button
              type="button"
              onClick={onOpenRateCard}
              className="font-bold text-[#21164F] underline decoration-[#FFAA00] underline-offset-2 hover:text-[#171039]"
            >
              {t.editRateCard}
            </button>
          </div>
        </div>
      </div>

      {/* Group 3 — Venue & Environment */}
      <div className="space-y-4 pt-5 border-t border-[#ECE6D2]">
        <div className="text-sm font-bold text-[#21164F]">
          {t.group3}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
          <div>
            <span className="text-xs font-semibold text-[#21164F] block mb-2">
              {t.setting}
            </span>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
              {(
                [
                  { value: "indoor", label: t.indoor, icon: Building2 },
                  { value: "outdoor", label: t.outdoor, icon: Trees },
                  { value: "mixed", label: t.mixed, icon: Sparkles },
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
              {t.venueCapacity}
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
              placeholder={t.venueCapacityPlaceholder}
              className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3 text-sm font-mono text-[#21164F] focus:border-[#21164F] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Group 4 — Special Instructions */}
      <div className="space-y-3 pt-5 border-t border-[#ECE6D2]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-[#21164F]">
              {t.group4}
            </span>
            {voiceEngineLabel && (
              <span className="rounded-md bg-[#FFFDF4] border border-[#ECE6D2] px-2 py-0.5 text-[11px] font-medium text-[#77758A]">
                {voiceEngineLabel}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {voiceState === "recording" ? (
              <>
                <span className="font-mono text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                  0:{String(recordSeconds).padStart(2, "0")} / 0:30
                </span>
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#21164F] text-[#FFAA00] px-3 py-1.5 text-xs font-bold transition"
                >
                  <Square className="h-3 w-3 fill-current" /> Stop &amp; Transcribe
                </button>
                <button
                  type="button"
                  onClick={handleCancelRecording}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#ECE6D2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#77758A] hover:text-[#21164F]"
                >
                  <X className="h-3.5 w-3.5" /> Cancel
                </button>
              </>
            ) : voiceState === "transcribing" ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-[#21164F]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFAA00]" /> Transcribing...
              </span>
            ) : voiceState === "fallback" ? (
              <button
                type="button"
                onClick={handleCancelRecording}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 text-white px-3 py-1.5 text-xs font-semibold animate-pulse"
              >
                <Square className="h-3 w-3 fill-current" /> {t.listening}
              </button>
            ) : (
              <>
                {voiceState === "error" && (
                  <button
                    type="button"
                    onClick={handleRetryStt}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-[#21164F]"
                  >
                    <RotateCcw className="h-3 w-3" /> Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleStartRecording}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border bg-[#FFFDF4] text-[#21164F] border-[#ECE6D2] hover:border-[#FFAA00] transition"
                >
                  <Mic className="h-3.5 w-3.5 text-[#FFAA00]" /> {t.voiceBrief}
                </button>
              </>
            )}
          </div>
        </div>

        <textarea
          rows={4}
          maxLength={600}
          value={input.notes ?? ""}
          onChange={(e) => onChange({ ...input, notes: e.target.value })}
          placeholder={t.notesPlaceholder}
          className="w-full rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-4 py-3.5 text-sm text-[#21164F] leading-relaxed placeholder:text-[#77758A]/75 focus:border-[#21164F] focus:bg-white focus:outline-none"
        />
        <div className="flex items-center justify-between text-xs text-[#77758A]">
          <span className={voiceState === "error" ? "text-rose-700 font-medium" : ""}>
            {voiceStatusMsg ?? t.notesHint}
          </span>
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
          <span>{loading ? t.conveneLoading : t.conveneBtn}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
        <p className="text-center text-xs text-[#77758A]">
          {t.conveneSub}
        </p>
      </div>
    </form>
  );
}
