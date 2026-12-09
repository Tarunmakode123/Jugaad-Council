"use client";

import { AlertTriangle, SlidersHorizontal } from "lucide-react";
import { SimulationReport } from "@/lib/types";

interface SurvivalScoreProps {
  simulation: SimulationReport;
  useWhatIf: boolean;
  onToggleWhatIf: (val: boolean) => void;
  whatIfContingencyPct: number;
  onChangeContingency: (val: number) => void;
  whatIfBufferMins: number;
  onChangeBuffer: (val: number) => void;
  whatIfRainBackup: boolean;
  onChangeRainBackup: (val: boolean) => void;
}

export function SurvivalScore({
  simulation,
  useWhatIf,
  onToggleWhatIf,
  whatIfContingencyPct,
  onChangeContingency,
  whatIfBufferMins,
  onChangeBuffer,
  whatIfRainBackup,
  onChangeRainBackup,
}: SurvivalScoreProps) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (simulation.score / 100) * circumference;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Circular Score Card */}
        <div className="lg:col-span-5 rounded-2xl bg-[#171039] text-white p-6 flex flex-col items-center text-center justify-between shadow-md">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#F4D96A]">
            Survival Score
          </div>

          <div className="relative my-4 flex items-center justify-center">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="#FFAA00"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-white">
                {simulation.score}
              </span>
              <span className="text-xs text-indigo-200 font-medium">/ 100</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-white">
              {simulation.passedTrials} of {simulation.totalTrials} simulated scenarios passed.
            </p>
            <p className="text-[11px] text-indigo-200/80 leading-relaxed border-t border-white/10 pt-2.5">
              This score represents performance in simulated scenarios. It is not a prediction or probability of real-world success.
            </p>
          </div>
        </div>

        {/* Top 3 Vulnerabilities */}
        <div className="lg:col-span-7 rounded-2xl border border-[#ECE6D2] bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#ECE6D2] pb-3">
            <div>
              <h3 className="text-base font-bold text-[#21164F]">
                Top 3 Vulnerabilities
              </h3>
              <p className="text-xs text-[#77758A]">
                Weakest areas identified across 200 seeded disruption trials (Seed:{" "}
                <span className="font-mono">{simulation.seed}</span>)
              </p>
            </div>
          </div>

          {simulation.topWeakPoints.length === 0 ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-medium text-emerald-800">
              No critical vulnerabilities detected across 200 simulated trials.
            </div>
          ) : (
            <div className="space-y-3">
              {simulation.topWeakPoints.map((wp, idx) => (
                <div
                  key={wp.category}
                  className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-900">
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                      #{idx + 1} {wp.label}
                    </span>
                    <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-mono font-bold text-rose-800">
                      {wp.failures} / {wp.trials} failed
                    </span>
                  </div>
                  <p className="text-xs text-[#77758A]">
                    <strong className="text-[#21164F]">Mitigation:</strong> {wp.mitigationHint}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Interactive What-If Sliders */}
      <div className="rounded-2xl border border-[#ECE6D2] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#FFAA00]" />
            <h3 className="text-sm font-bold text-[#21164F]">
              What-If Resilience Stress Tester
            </h3>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#21164F] cursor-pointer">
            <input
              type="checkbox"
              checked={useWhatIf}
              onChange={(e) => onToggleWhatIf(e.target.checked)}
              className="rounded accent-[#21164F]"
            />
            Apply What-If Overrides
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
          <label className="block">
            <span className="font-semibold text-[#21164F]">
              Contingency Reserve: <span className="font-mono">{whatIfContingencyPct}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={25}
              value={whatIfContingencyPct}
              onChange={(e) => {
                onChangeContingency(Number(e.target.value));
                onToggleWhatIf(true);
              }}
              className="w-full mt-2 accent-[#21164F]"
            />
          </label>

          <label className="block">
            <span className="font-semibold text-[#21164F]">
              Schedule Buffer: <span className="font-mono">{whatIfBufferMins} mins</span>
            </span>
            <input
              type="range"
              min={0}
              max={30}
              step={5}
              value={whatIfBufferMins}
              onChange={(e) => {
                onChangeBuffer(Number(e.target.value));
                onToggleWhatIf(true);
              }}
              className="w-full mt-2 accent-[#21164F]"
            />
          </label>

          <label className="flex items-center gap-2.5 pt-2 font-semibold text-[#21164F] cursor-pointer">
            <input
              type="checkbox"
              checked={whatIfRainBackup}
              onChange={(e) => {
                onChangeRainBackup(e.target.checked);
                onToggleWhatIf(true);
              }}
              className="rounded accent-[#21164F]"
            />
            Include Rain &amp; DG Power Backup
          </label>
        </div>
      </div>
    </div>
  );
}
