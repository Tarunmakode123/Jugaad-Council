"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Database,
  FileCode2,
  Globe,
  HelpCircle,
  IndianRupee,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useLanguage } from "@/components/shared/LanguageContext";
import { useTheme } from "@/components/shared/ThemeContext";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import { AppLanguage } from "@/lib/types";

interface HeaderProps {
  onOpenRateCard?: () => void;
  onLoadSample?: () => void;
  onOpenHowItWorks?: () => void;
  onOpenPrompts?: () => void;
  onOpenSavedPlans?: () => void;
  onResetHome?: () => void;
}

const LANGUAGES: AppLanguage[] = ["en", "hinglish", "hi"];

export function Header({
  onOpenRateCard,
  onLoadSample,
  onOpenHowItWorks,
  onOpenPrompts,
  onOpenSavedPlans,
  onResetHome,
}: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { mode, toggleMode } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#171039]/95 backdrop-blur-md text-white border-b border-white/10">
      <div className="h-[3px] w-full marigold-strip" />
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onResetHome ? (
            <button
              type="button"
              onClick={onResetHome}
              className="flex items-center gap-2.5 text-left group min-w-0"
            >
              <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 shadow-xs group-hover:scale-105 transition" />
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-bold tracking-tight text-white truncate">
                  Jugaad Council
                </span>
                <span className="block text-[11px] sm:text-xs text-[#F4D96A]/90 truncate">
                  {t.tagline}
                </span>
              </div>
            </button>
          ) : (
            <Link href="/" className="flex items-center gap-2.5 group min-w-0">
              <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 shadow-xs group-hover:scale-105 transition" />
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-bold tracking-tight text-white truncate">
                  Jugaad Council
                </span>
                <span className="block text-[11px] sm:text-xs text-[#F4D96A]/90 truncate">
                  {t.tagline}
                </span>
              </div>
            </Link>
          )}
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          <a
            href="#events"
            className="inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white transition"
          >
            Events
          </a>

          <div
            className="inline-flex items-center rounded-lg bg-white/10 border border-white/15 p-0.5"
            role="group"
            aria-label="Language selector"
          >
            <Globe className="h-3.5 w-3.5 text-[#F4D96A] ml-1.5 mr-1" />
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                  language === lang
                    ? "bg-[#FFAA00] text-[#171039]"
                    : "text-indigo-100 hover:text-white"
                }`}
                title={LANGUAGE_LABELS[lang].label}
              >
                {LANGUAGE_LABELS[lang].short}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleMode}
            className="inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 p-1.5 text-[#F4D96A] transition"
            aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={mode === "dark" ? "Light Mode" : "Dark Mode"}
          >
            {mode === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {onOpenPrompts && (
            <button
              type="button"
              onClick={onOpenPrompts}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white transition"
            >
              <FileCode2 className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>Prompts</span>
            </button>
          )}

          {onOpenSavedPlans && (
            <button
              type="button"
              onClick={onOpenSavedPlans}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white transition"
            >
              <Database className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>Saved Plans</span>
            </button>
          )}

          {onOpenHowItWorks && (
            <button
              type="button"
              onClick={onOpenHowItWorks}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white transition"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#F4D96A]" />
              <span>{t.howItWorks}</span>
            </button>
          )}

          {onOpenRateCard && (
            <button
              type="button"
              onClick={onOpenRateCard}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white border border-white/15 transition"
            >
              <IndianRupee className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span>{t.rateCard}</span>
            </button>
          )}

          {onLoadSample && (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFAA00] hover:bg-[#f5b638] px-3 py-1.5 text-xs font-bold text-[#171039] shadow-xs transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.samplePlan}</span>
            </button>
          )}
        </nav>

        {/* Mobile Compact Bar */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleMode}
            className="inline-flex items-center justify-center rounded-lg bg-white/10 border border-white/15 p-2 text-[#F4D96A]"
            aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {mode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {onLoadSample && (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1 rounded-lg bg-[#FFAA00] px-2.5 py-2 text-xs font-bold text-[#171039]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Sample</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg bg-white/10 border border-white/15 p-2 text-white"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#140D33] px-4 py-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-indigo-200 flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-[#F4D96A]" /> Language
            </span>
            <div className="inline-flex items-center rounded-lg bg-white/10 border border-white/15 p-0.5">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    language === lang
                      ? "bg-[#FFAA00] text-[#171039]"
                      : "text-indigo-100"
                  }`}
                >
                  {LANGUAGE_LABELS[lang].short}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {onOpenRateCard && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenRateCard();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/15 py-2.5 text-xs font-semibold text-white"
              >
                <IndianRupee className="h-3.5 w-3.5 text-[#FFAA00]" /> {t.rateCard}
              </button>
            )}
            {onOpenPrompts && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPrompts();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/15 py-2.5 text-xs font-semibold text-white"
              >
                <FileCode2 className="h-3.5 w-3.5 text-[#FFAA00]" /> Prompts
              </button>
            )}
            {onOpenSavedPlans && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSavedPlans();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/15 py-2.5 text-xs font-semibold text-white"
              >
                <Database className="h-3.5 w-3.5 text-[#FFAA00]" /> Saved Plans
              </button>
            )}
            {onOpenHowItWorks && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenHowItWorks();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/15 py-2.5 text-xs font-semibold text-white"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#F4D96A]" /> {t.howItWorks}
              </button>
            )}
            <a
              href="#events"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center rounded-xl bg-white/10 border border-white/15 py-2.5 text-xs font-semibold text-white"
            >
              Events We Plan
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
