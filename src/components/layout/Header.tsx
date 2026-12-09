"use client";

import Link from "next/link";
import { HelpCircle, IndianRupee, Sparkles } from "lucide-react";

interface HeaderProps {
  onOpenRateCard?: () => void;
  onLoadSample?: () => void;
  onOpenHowItWorks?: () => void;
  onResetHome?: () => void;
}

export function Header({
  onOpenRateCard,
  onLoadSample,
  onOpenHowItWorks,
  onResetHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#171039]/95 backdrop-blur-md text-white border-b border-white/10">
      <div className="h-[3px] w-full marigold-strip" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {onResetHome ? (
            <button
              type="button"
              onClick={onResetHome}
              className="flex items-center gap-3 text-left group"
            >
              <div className="h-9 w-9 rounded-lg bg-[#FFAA00] text-[#171039] flex items-center justify-center font-extrabold text-lg shadow-xs group-hover:scale-105 transition">
                ज
              </div>
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-bold tracking-tight text-white">
                  Jugaad Council
                </span>
                <span className="block text-[11px] text-[#F4D96A]/90 truncate">
                  Pehle bahas, phir party.
                </span>
              </div>
            </button>
          ) : (
            <Link href="/" className="flex items-center gap-3 group">
              <div className="h-9 w-9 rounded-lg bg-[#FFAA00] text-[#171039] flex items-center justify-center font-extrabold text-lg shadow-xs group-hover:scale-105 transition">
                ज
              </div>
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-bold tracking-tight text-white">
                  Jugaad Council
                </span>
                <span className="block text-[11px] text-[#F4D96A]/90 truncate">
                  Pehle bahas, phir party.
                </span>
              </div>
            </Link>
          )}
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          {onOpenHowItWorks && (
            <button
              type="button"
              onClick={onOpenHowItWorks}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white transition"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#F4D96A]" />
              <span className="hidden sm:inline">How It Works</span>
            </button>
          )}

          {onOpenRateCard && (
            <button
              type="button"
              onClick={onOpenRateCard}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white border border-white/15 transition"
            >
              <IndianRupee className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>Rate Card</span>
            </button>
          )}

          {onLoadSample && (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFAA00] hover:bg-[#f5b638] px-3 py-1.5 text-xs font-bold text-[#171039] shadow-xs transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Sample Plan</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
