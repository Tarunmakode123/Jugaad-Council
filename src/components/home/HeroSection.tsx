"use client";

import { ArrowRight, CheckCircle2, Compass, Hammer, RefreshCw, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="border-b border-[#ECE6D2] bg-white/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#FFAA00]/45 bg-[#FFAA00]/10 px-3 py-1.5 text-xs font-semibold text-[#21164F]">
              <span>{t.heroSteps[0]}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>{t.heroSteps[1]}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>{t.heroSteps[2]}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>{t.heroSteps[3]}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#21164F] leading-[1.15]">
              {t.heroTitleBefore}
              <span className="underline decoration-[#FFAA00] decoration-4 underline-offset-4">
                {t.heroTitleHighlight}
              </span>
              .
            </h1>

            <p className="text-base text-[#77758A] max-w-xl leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Connected Multi-Agent Workflow Composition */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#171039] p-5 sm:p-6 text-white shadow-lg border border-[#21164F] space-y-4">
              <div className="flex items-center justify-between text-xs text-[#F4D96A] font-medium">
                <span>Connected Council Workflow</span>
                <span className="inline-flex items-center gap-1.5 text-indigo-200">
                  <RefreshCw className="h-3.5 w-3.5 text-[#FFAA00]" /> Up to 3 Debate Rounds
                </span>
              </div>

              {/* Connected Nodes: Sutradhar -> Karyakarta -> Nuksdaar -> Improved Plan */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-stretch">
                <div className="relative rounded-xl bg-[#21164F] border border-white/10 p-3.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-7 w-7 rounded-lg bg-[#FFAA00]/15 text-[#FFAA00] flex items-center justify-center shrink-0">
                      <Compass className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-white">Sutradhar</span>
                  </div>
                  <p className="text-xs text-indigo-200 leading-snug">
                    Sets tasks &amp; timeline anchors
                  </p>
                </div>

                <div className="relative rounded-xl bg-[#21164F] border border-white/10 p-3.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-7 w-7 rounded-lg bg-indigo-400/15 text-indigo-300 flex items-center justify-center shrink-0">
                      <Hammer className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-white">Karyakarta</span>
                  </div>
                  <p className="text-xs text-indigo-200 leading-snug">
                    Drafts budget &amp; schedule
                  </p>
                </div>

                <div className="relative rounded-xl bg-[#21164F] border border-rose-400/30 p-3.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-7 w-7 rounded-lg bg-rose-500/15 text-rose-300 flex items-center justify-center shrink-0">
                      <ShieldAlert className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-white">Nuksdaar</span>
                  </div>
                  <p className="text-xs text-rose-200 leading-snug">
                    Audits risks &amp; objects
                  </p>
                </div>

                <div className="relative rounded-xl bg-emerald-950/60 border border-emerald-400/40 p-3.5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-7 w-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-emerald-200">Verified Plan</span>
                  </div>
                  <p className="text-xs text-emerald-100/90 leading-snug">
                    200-trial survival score
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-200">
                <span>Sutradhar → Karyakarta → Nuksdaar → Improved Plan</span>
                <span className="font-mono font-semibold text-[#FFAA00]">
                  Hard INR Cap Enforced
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
