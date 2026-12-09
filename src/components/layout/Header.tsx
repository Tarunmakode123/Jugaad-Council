"use client";

import Link from "next/link";
import { FileCode2, Globe, HelpCircle, IndianRupee, Moon, Sparkles, Sun } from "lucide-react";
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
  onResetHome?: () => void;
}

const LANGUAGES: AppLanguage[] = ["en", "hinglish", "hi"];

export function Header({
  onOpenRateCard,
  onLoadSample,
  onOpenHowItWorks,
  onOpenPrompts,
  onResetHome,
}: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { mode, toggleMode } = useTheme();

  return (
    <header className="sticky top-0 z-40 bg-[#171039]/95 backdrop-blur-md text-white border-b border-white/10">
      <div className="h-[3px] w-full marigold-strip" />
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-0 sm:h-16 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          {onResetHome ? (
            <button
              type="button"
              onClick={onResetHome}
              className="flex items-center gap-2.5 text-left group"
            >
              <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 shadow-xs group-hover:scale-105 transition" />
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-bold tracking-tight text-white">
                  Jugaad Council
                </span>
                <span className="block text-[11px] sm:text-xs text-[#F4D96A]/90 truncate">
                  {t.tagline}
                </span>
              </div>
            </button>
          ) : (
            <Link href="/" className="flex items-center gap-2.5 group">
              <BrandLogo className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 shadow-xs group-hover:scale-105 transition" />
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-bold tracking-tight text-white">
                  Jugaad Council
                </span>
                <span className="block text-[11px] sm:text-xs text-[#F4D96A]/90 truncate">
                  {t.tagline}
                </span>
              </div>
            </Link>
          )}
        </div>

        <nav className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 w-full sm:w-auto">
          <a
            href="#events"
            className="hidden lg:inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white transition"
          >
            Events
          </a>
          {/* Optional Language Switcher */}
          <div
            className="inline-flex items-center rounded-lg bg-white/10 border border-white/15 p-0.5"
            role="group"
            aria-label="Language selector"
          >
            <Globe className="h-3.5 w-3.5 text-[#F4D96A] ml-1.5 mr-1 hidden sm:block" />
            {LANGUAGES.map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                    active
                      ? "bg-[#FFAA00] text-[#171039]"
                      : "text-indigo-100 hover:text-white"
                  }`}
                  title={LANGUAGE_LABELS[lang].label}
                >
                  {LANGUAGE_LABELS[lang].short}
                </button>
              );
            })}
          </div>

          {/* Optional Color Mode Toggle */}
          <button
            type="button"
            onClick={toggleMode}
            className="inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 p-1.5 text-[#F4D96A] transition"
            aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={mode === "dark" ? "Light Mode" : "Dark Mode"}
          >
            {mode === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          {onOpenPrompts && (
            <button
              type="button"
              onClick={onOpenPrompts}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white transition"
              title="View Agent Prompts"
            >
              <FileCode2 className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span className="hidden md:inline">Prompts</span>
            </button>
          )}

          {onOpenHowItWorks && (
            <button
              type="button"
              onClick={onOpenHowItWorks}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white transition"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#F4D96A]" />
              <span className="hidden md:inline">{t.howItWorks}</span>
            </button>
          )}

          {onOpenRateCard && (
            <button
              type="button"
              onClick={onOpenRateCard}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/10 hover:text-white border border-white/15 transition"
            >
              <IndianRupee className="h-3.5 w-3.5 text-[#FFAA00]" />
              <span className="hidden sm:inline">{t.rateCard}</span>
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
      </div>
    </header>
  );
}
