"use client";

import { useEffect, useState } from "react";
import { Check, Copy, FileCode2, X } from "lucide-react";

interface PromptsModalProps {
  open: boolean;
  onClose: () => void;
}

type AgentKey = "sutradhar" | "karyakarta" | "nuksdaar";

const AGENT_TABS: { key: AgentKey; label: string; role: string }[] = [
  { key: "sutradhar", label: "Sutradhar", role: "Mastermind" },
  { key: "karyakarta", label: "Karyakarta", role: "Workhorse" },
  { key: "nuksdaar", label: "Nuksdaar", role: "Devil's Advocate" },
];

export function PromptsModal({ open, onClose }: PromptsModalProps) {
  const [activeTab, setActiveTab] = useState<AgentKey>("sutradhar");
  const [prompts, setPrompts] = useState<Record<AgentKey, string> | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || prompts) return;
    fetch("/api/prompts")
      .then((r) => r.json())
      .then((data: Record<AgentKey, string>) => {
        if (data.sutradhar) setPrompts(data);
      })
      .catch(() => {
        // ignore
      });
  }, [open, prompts]);

  if (!open) return null;

  const activeText = prompts?.[activeTab] ?? "Loading prompt...";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171039]/65 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompts-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#FFFDF4] border border-[#ECE6D2] shadow-2xl overflow-hidden">
        <div className="h-1 w-full marigold-strip" />
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#ECE6D2] bg-white">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="h-5 w-5 text-[#FFAA00]" />
            <div>
              <h2 id="prompts-modal-title" className="text-base sm:text-lg font-bold text-[#21164F]">
                Agent System Prompts (/prompts)
              </h2>
              <p className="text-xs text-[#77758A]">
                Live system instructions used by Gemini 2.5 Flash for each Council step.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#77758A] hover:bg-slate-100 hover:text-[#21164F]"
            aria-label="Close prompts modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-3 border-b border-[#ECE6D2] bg-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {AGENT_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? "bg-[#21164F] text-[#FFAA00]"
                      : "bg-[#FFFDF4] border border-[#ECE6D2] text-[#21164F] hover:border-[#FFAA00]"
                  }`}
                >
                  {tab.label} ({tab.role})
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE6D2] bg-[#FFFDF4] px-3 py-1.5 text-xs font-semibold text-[#21164F] hover:border-[#FFAA00]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy Prompt
              </>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#21164F] bg-white border border-[#ECE6D2] rounded-xl p-4">
            {activeText}
          </pre>
        </div>
      </div>
    </div>
  );
}
