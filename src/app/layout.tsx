import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jugaad Council — Pehle bahas, phir party",
  description:
    "Multi-agent AI Indian event planner that challenges inputs, debates in 3 rounds, and stress-tests plans against 200 simulated disruptions.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FFFDF5] text-[#1A1446]">
        {children}
      </body>
    </html>
  );
}
