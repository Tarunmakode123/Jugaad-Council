"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useLanguage } from "@/components/shared/LanguageContext";

interface FooterProps {
  onOpenRateCard?: () => void;
  onLoadSample?: () => void;
  onOpenHowItWorks?: () => void;
}

export function Footer({
  onOpenRateCard,
  onLoadSample,
  onOpenHowItWorks,
}: FooterProps) {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#171039] text-white border-t border-white/10 mt-12">
      <div className="h-[3px] w-full marigold-strip" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <BrandLogo className="h-9 w-9 shrink-0" />
              <div>
                <div className="text-base font-bold text-white">Jugaad Council</div>
                <div className="text-xs text-[#F4D96A]">{t.tagline}</div>
              </div>
            </div>
            <p className="text-xs text-indigo-200/85 leading-relaxed">
              Multi-agent AI event planning built for Indian budgets, outdoor realities, and last-minute surprises.
            </p>
          </div>

          {/* Explore Links */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#F4D96A]">
              Explore
            </div>
            <ul className="space-y-2 text-xs text-indigo-200">
              <li>
                <a href="#planner" className="hover:text-white transition">
                  Event Planner Studio
                </a>
              </li>
              <li>
                <a href="#events" className="hover:text-white transition">
                  Events We Plan
                </a>
              </li>
              {onOpenRateCard && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenRateCard}
                    className="hover:text-white transition"
                  >
                    {t.rateCard}
                  </button>
                </li>
              )}
              {onLoadSample && (
                <li>
                  <button
                    type="button"
                    onClick={onLoadSample}
                    className="hover:text-white transition"
                  >
                    {t.samplePlan}
                  </button>
                </li>
              )}
              {onOpenHowItWorks && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenHowItWorks}
                    className="hover:text-white transition"
                  >
                    {t.howItWorks}
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* The Agent Trio */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#F4D96A]">
              The Agent Trio
            </div>
            <ul className="space-y-2 text-xs text-indigo-200">
              <li>
                <strong className="text-white">Sutradhar (सूत्रधार)</strong> — Mastermind
              </li>
              <li>
                <strong className="text-white">Karyakarta (कार्यकर्ता)</strong> — Workhorse
              </li>
              <li>
                <strong className="text-white">Nuksdaar (नुक़्सदार)</strong> — Devil&apos;s Advocate
              </li>
            </ul>
          </div>

          {/* Built-In Safeguards */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#F4D96A]">
              Built-In Safeguards
            </div>
            <ul className="space-y-2 text-xs text-indigo-200/90">
              <li>Hard INR Budget Cap (₹0 Overrun)</li>
              <li>200-Trial Disruption Stress Test</li>
              <li>Weather, Power &amp; Permit Checks</li>
            </ul>
            <div className="pt-1">
              <Link
                href="/share/sample-pune-fest"
                className="inline-block rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#F4D96A] transition"
              >
                View Sample Blueprint →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-indigo-200/70">
          <span>© 2026 Jugaad Council • PromptWars × Syntax Squad</span>
          <span>All prices shown in plans are planning estimates in INR (₹).</span>
        </div>
      </div>
    </footer>
  );
}
