"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { TRANSLATIONS } from "@/lib/i18n";
import { AppLanguage } from "@/lib/types";

const LANG_STORAGE_KEY = "jugaad_council_lang_v1";

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (typeof TRANSLATIONS)["en"];
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  t: TRANSLATIONS.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as AppLanguage | null;
      if (saved === "en" || saved === "hinglish" || saved === "hi") {
        queueMicrotask(() => setLanguageState(saved));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: TRANSLATIONS[language] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
