import type { Metadata } from "next";
import { LanguageProvider } from "@/components/shared/LanguageContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jugaad Council — Pehle bahas, phir party.",
  description:
    "Three AI agents. One event plan. Zero blind assumptions. Plan, debate, validate, and stress-test your Indian event against 200 simulated disruptions.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col jaali-bg text-[#21164F]">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
