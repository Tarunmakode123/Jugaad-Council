"use client";

import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";

interface HeroSectionProps {
  onStartPlanning?: () => void;
  onLoadSample?: () => void;
}

export function HeroSection({ onStartPlanning, onLoadSample }: HeroSectionProps) {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden border-b border-[#ECE6D2]">
      {/* Subtle modern ambient radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 75% 20%, rgba(255, 170, 0, 0.14), transparent 70%), radial-gradient(ellipse 50% 50% at 15% 80%, rgba(33, 22, 79, 0.06), transparent 70%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Editorial Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 rounded-full border border-[#FFAA00]/40 bg-white/80 backdrop-blur-xs px-3.5 py-1.5 text-xs font-semibold text-[#21164F] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#FFAA00]" />
              <span>{t.heroSteps[0]}</span>
              <ArrowRight className="h-3 w-3 text-[#FFAA00]" />
              <span>{t.heroSteps[1]}</span>
              <ArrowRight className="h-3 w-3 text-[#FFAA00]" />
              <span>{t.heroSteps[2]}</span>
              <ArrowRight className="h-3 w-3 text-[#FFAA00]" />
              <span>{t.heroSteps[3]}</span>
            </div>

            <h1 className="text-[1.95rem] sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-[-0.025em] text-[#21164F] leading-[1.1]">
              {t.heroTitleBefore}
              <span className="bg-gradient-to-r from-[#D97706] via-[#FFAA00] to-[#EA580C] bg-clip-text text-transparent">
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
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#21164F] hover:bg-[#171039] text-[#FFAA00] font-bold px-6 py-3.5 text-sm sm:text-base shadow-lg shadow-[#21164F]/15 transition cursor-pointer"
              >
                <span>Plan Your Event</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {onLoadSample && (
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ECE6D2] bg-white hover:border-[#FFAA00] text-[#21164F] font-semibold px-5 py-3.5 text-sm sm:text-base shadow-2xs transition cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#FFAA00]" />
                  <span>Watch Sample Debate</span>
                </button>
              )}
            </div>

            {/* Clean 3-Stat Proof Bar */}
            <div className="pt-4 border-t border-[#ECE6D2] grid grid-cols-3 gap-2 sm:gap-4 max-w-lg">
              <div>
                <div className="text-base sm:text-2xl font-extrabold text-[#21164F]">
                  3 Agents
                </div>
                <div className="text-[11px] sm:text-xs text-[#77758A]">Debate &amp; verify</div>
              </div>
              <div>
                <div className="text-base sm:text-2xl font-extrabold text-[#21164F]">
                  ₹0 Over
                </div>
                <div className="text-[11px] sm:text-xs text-[#77758A]">Hard budget cap</div>
              </div>
              <div>
                <div className="text-base sm:text-2xl font-extrabold text-[#21164F]">
                  200 Trials
                </div>
                <div className="text-[11px] sm:text-xs text-[#77758A]">Disruption sim</div>
              </div>
            </div>
          </div>

          {/* Right: Modern Layered Product Preview Window */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-br from-[#FFAA00]/30 via-[#21164F]/20 to-indigo-500/20 blur-xl opacity-70" />
              <div className="relative rounded-2xl bg-[#140E33] text-white shadow-2xl border border-white/15 overflow-hidden">
                {/* Window Chrome */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-white/[0.04] border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    <span className="ml-2 text-xs font-mono text-indigo-200/80">
                      council-room • pune-fest
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Approved (Round 2)
                  </span>
                </div>

                {/* Debate Feed Preview */}
                <div className="p-5 space-y-3 text-xs">
                  <div className="rounded-xl bg-white/[0.05] border border-white/10 p-3.5 flex items-start gap-3">
                    <Image
                      src="/agents/sutradhar.jpg"
                      alt="Sutradhar (सूत्रधार)"
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-xl object-cover border border-[#FFAA00]/50 shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="font-bold text-[#F4D96A]">
                        Sutradhar (सूत्रधार) • Strategy
                      </div>
                      <p className="text-indigo-100/90 leading-relaxed">
                        Allocate stage, sound, catering &amp; permits strictly under ₹1,50,000 cap.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-rose-500/10 border border-rose-400/25 p-3.5 flex items-start gap-3">
                    <Image
                      src="/agents/nuksdaar.jpg"
                      alt="Nuksdaar (नुक़्सदार)"
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-xl object-cover border border-rose-400/50 shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="font-bold text-rose-300 flex items-center gap-1.5">
                        Nuksdaar (नुक़्सदार) • Round 1 Objection
                      </div>
                      <p className="text-rose-100/90 leading-relaxed">
                        Draft overshoots cap by ₹4,000 and outdoor lawn lacks rain &amp; DG backup.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-3.5 flex items-start gap-3">
                    <Image
                      src="/agents/karyakarta.jpg"
                      alt="Karyakarta (कार्यकर्ता)"
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-xl object-cover border border-emerald-400/50 shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="font-bold text-emerald-300">
                        Karyakarta (कार्यकर्ता) • Round 2 Fix
                      </div>
                      <p className="text-emerald-100/90 leading-relaxed">
                        Trimmed decor 15%, carved 12% contingency, added shamiana + 30kVA DG set.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom Live Simulation Bar */}
                <div className="px-5 py-3.5 bg-white/[0.04] border-t border-white/10 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-indigo-200">
                    <span className="font-semibold text-white">Survival Score:</span>
                    <span className="font-mono text-[#FFAA00] font-bold">86 / 100</span>
                  </div>
                  <div className="flex-1 max-w-[160px] h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-[#FFAA00] to-emerald-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
