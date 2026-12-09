"use client";

import { ArrowRight, CheckCircle2, Compass, Hammer, ShieldAlert, Sparkles, XCircle } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";

interface HeroSectionProps {
  onStartPlanning?: () => void;
  onLoadSample?: () => void;
}

export function HeroSection({ onStartPlanning, onLoadSample }: HeroSectionProps) {
  const { t } = useLanguage();

  return (
    <section className="border-b border-[#ECE6D2] bg-white/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 rounded-lg border border-[#FFAA00]/45 bg-[#FFAA00]/10 px-3 py-1.5 text-xs font-semibold text-[#21164F]">
              <span>{t.heroSteps[0]}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>{t.heroSteps[1]}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>{t.heroSteps[2]}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>{t.heroSteps[3]}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight text-[#21164F] leading-[1.13]">
              {t.heroTitleBefore}
              <span className="underline decoration-[#FFAA00] decoration-4 underline-offset-4">
                {t.heroTitleHighlight}
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-[#77758A] max-w-xl leading-relaxed">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartPlanning}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#21164F] hover:bg-[#171039] text-[#FFAA00] font-bold px-6 py-3.5 text-sm sm:text-base shadow-md transition"
              >
                <span>Plan Your Event</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {onLoadSample && (
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] hover:border-[#FFAA00] text-[#21164F] font-semibold px-5 py-3.5 text-sm sm:text-base transition"
                >
                  <Sparkles className="h-4 w-4 text-[#FFAA00]" />
                  <span>Watch Sample Debate</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Debate Snapshot Visual */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#171039] p-5 sm:p-6 text-white shadow-xl border border-[#21164F] space-y-4">
              <div className="flex items-center justify-between text-xs text-[#F4D96A] font-semibold">
                <span>Live Council Snapshot — Pune College Fest</span>
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-indigo-100">
                  2 Rounds
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="rounded-xl bg-[#21164F] border border-white/10 p-3 flex items-start gap-2.5">
                  <Compass className="h-4 w-4 text-[#FFAA00] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#F4D96A]">Sutradhar:</span>{" "}
                    <span className="text-indigo-100">
                      Split into stage, sound, catering, and permits under ₹1,50,000 cap.
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-rose-950/50 border border-rose-400/30 p-3 flex items-start gap-2.5">
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-rose-300">Nuksdaar (Round 1 Objection):</span>{" "}
                    <span className="text-rose-100">
                      Draft overshoots cap by ₹4,000 and outdoor lawn has no rain or DG power backup.
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/35 p-3 flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-emerald-300">Karyakarta (Round 2 Fix):</span>{" "}
                    <span className="text-emerald-100">
                      Trimmed decor 15%, added 12% contingency + waterproof canopy + 30kVA DG set.
                    </span>
                  </div>
                </div>
              </div>

              {/* Connected 4-node strip */}
              <div className="pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 text-indigo-200">
                  <Compass className="h-3.5 w-3.5 text-[#FFAA00]" /> Sutradhar
                </div>
                <div className="flex items-center gap-1.5 text-indigo-200">
                  <Hammer className="h-3.5 w-3.5 text-indigo-300" /> Karyakarta
                </div>
                <div className="flex items-center gap-1.5 text-indigo-200">
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-300" /> Nuksdaar
                </div>
                <div className="font-mono font-bold text-[#FFAA00] sm:text-right">
                  200-Trial Score
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
