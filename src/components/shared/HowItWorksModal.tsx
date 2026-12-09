"use client";

import Image from "next/image";
import { CheckCircle2, X } from "lucide-react";

interface HowItWorksModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowItWorksModal({ open, onClose }: HowItWorksModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171039]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-it-works-title"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#FFFDF4] border border-[#ECE6D2] shadow-2xl overflow-hidden">
        <div className="h-1 w-full marigold-strip" />
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ECE6D2] bg-white">
          <div>
            <h2 id="how-it-works-title" className="text-lg font-bold text-[#21164F]">
              How Jugaad Council Works
            </h2>
            <p className="text-xs text-[#77758A]">
              Plan → Debate → Validate → Simulate
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#77758A] hover:bg-slate-100 hover:text-[#21164F]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#ECE6D2] bg-white p-3.5">
              <div className="flex items-center gap-2.5 font-bold text-[#21164F] text-xs mb-1.5">
                <Image
                  src="/agents/sutradhar.jpg"
                  alt="Sutradhar (सूत्रधार)"
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-lg object-cover border border-[#FFAA00]/60 shrink-0"
                />
                <span>1. Sutradhar (सूत्रधार)</span>
              </div>
              <p className="text-xs text-[#77758A]">
                Decomposes your event into prioritized tasks, dependencies, owners, and timeline anchors.
              </p>
            </div>
            <div className="rounded-xl border border-[#ECE6D2] bg-white p-3.5">
              <div className="flex items-center gap-2.5 font-bold text-[#21164F] text-xs mb-1.5">
                <Image
                  src="/agents/karyakarta.jpg"
                  alt="Karyakarta (कार्यकर्ता)"
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-lg object-cover border border-emerald-400/60 shrink-0"
                />
                <span>2. Karyakarta (कार्यकर्ता)</span>
              </div>
              <p className="text-xs text-[#77758A]">
                Drafts the schedule, INR budget split (never over cap), and execution checklist.
              </p>
            </div>
            <div className="rounded-xl border border-[#ECE6D2] bg-white p-3.5">
              <div className="flex items-center gap-2.5 font-bold text-[#21164F] text-xs mb-1.5">
                <Image
                  src="/agents/nuksdaar.jpg"
                  alt="Nuksdaar (नुक़्सदार)"
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-lg object-cover border border-rose-400/60 shrink-0"
                />
                <span>3. Nuksdaar (नुक़्सदार)</span>
              </div>
              <p className="text-xs text-[#77758A]">
                Runs deterministic code validators + AI risk review for up to 3 debate rounds.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#ECE6D2] bg-white p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#21164F]">
              4-Step Verification Loop
            </h3>
            <ul className="space-y-1.5 text-xs text-[#77758A]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#21164F]">Input Challenge:</strong> Nuksdaar checks your budget, guest count, and venue capacity against the INR rate card before planning starts.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#21164F]">3-Round Debate:</strong> Blockers are sent back to Sutradhar and Karyakarta with specific fix hints until approved or flagged after Round 3.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#21164F]">200-Trial Resilience Simulation:</strong> A seeded PRNG stress-tests the final blueprint against rain, power cuts, vendor delays, guest surges, and permit checks.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
