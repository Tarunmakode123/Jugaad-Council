"use client";

import { ArrowRight, Compass, Hammer, ShieldAlert } from "lucide-react";

export function HeroSection() {
  return (
    <section className="border-b border-[#ECE6D2] bg-white/75">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#FFAA00]/40 bg-[#FFAA00]/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#21164F]">
              <span>Plan</span>
              <ArrowRight className="h-3 w-3 text-[#FFAA00]" />
              <span>Debate</span>
              <ArrowRight className="h-3 w-3 text-[#FFAA00]" />
              <span>Validate</span>
              <ArrowRight className="h-3 w-3 text-[#FFAA00]" />
              <span>Simulate</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#21164F] leading-tight">
              Your event deserves a plan that{" "}
              <span className="underline decoration-[#FFAA00] decoration-3 underline-offset-4">
                survives reality
              </span>
              .
            </h1>

            <p className="text-sm sm:text-base text-[#77758A] max-w-2xl">
              Three AI agents. One event plan. Zero blind assumptions.
            </p>
          </div>

          {/* CSS-crafted 3-Agent Council Visual */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#171039] p-4 sm:p-5 text-white shadow-lg border border-[#21164F]">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-[#F4D96A]/80 mb-3">
                <span>Council Architecture</span>
                <span>Max 3 Debate Rounds</span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-[#21164F] border border-white/10 p-3 text-center">
                  <div className="mx-auto mb-2 h-8 w-8 rounded-lg bg-[#FFAA00]/15 text-[#FFAA00] flex items-center justify-center">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div className="text-xs font-bold text-white">Sutradhar</div>
                  <div className="text-[10px] text-[#F4D96A]">Mastermind</div>
                </div>

                <div className="rounded-xl bg-[#21164F] border border-white/10 p-3 text-center">
                  <div className="mx-auto mb-2 h-8 w-8 rounded-lg bg-indigo-400/15 text-indigo-300 flex items-center justify-center">
                    <Hammer className="h-4 w-4" />
                  </div>
                  <div className="text-xs font-bold text-white">Karyakarta</div>
                  <div className="text-[10px] text-indigo-200">Workhorse</div>
                </div>

                <div className="rounded-xl bg-[#21164F] border border-rose-400/25 p-3 text-center">
                  <div className="mx-auto mb-2 h-8 w-8 rounded-lg bg-rose-500/15 text-rose-300 flex items-center justify-center">
                    <ShieldAlert className="h-4 w-4" />
                  </div>
                  <div className="text-xs font-bold text-white">Nuksdaar</div>
                  <div className="text-[10px] text-rose-200">Devil&apos;s Advocate</div>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-indigo-200">
                <span>Deterministic Code Checks</span>
                <span className="font-mono font-semibold text-[#FFAA00]">200 Disruption Trials</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
