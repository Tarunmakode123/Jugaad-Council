"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, Database, Loader2, X, XCircle } from "lucide-react";
import { formatInr } from "@/lib/rate-card";
import type { PlanSummaryItem } from "@/lib/supabase";

interface SavedPlansModalProps {
  open: boolean;
  onClose: () => void;
}

export function SavedPlansModal({ open, onClose }: SavedPlansModalProps) {
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<PlanSummaryItem[]>([]);
  const [source, setSource] = useState<"supabase" | "memory">("supabase");

  useEffect(() => {
    if (!open) return;
    let active = true;
    queueMicrotask(() => setLoading(true));
    fetch("/api/plans")
      .then((r) => r.json())
      .then((data: { plans?: PlanSummaryItem[]; source?: "supabase" | "memory" }) => {
        if (!active) return;
        setPlans(data.plans ?? []);
        setSource(data.source ?? "supabase");
      })
      .catch(() => {
        if (active) setPlans([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171039]/65 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-plans-title"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#FFFDF4] border border-[#ECE6D2] shadow-2xl overflow-hidden">
        <div className="h-1 w-full marigold-strip" />
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#ECE6D2] bg-white">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#FFAA00]" />
            <div>
              <h2 id="saved-plans-title" className="text-base sm:text-lg font-bold text-[#21164F]">
                Saved Event Plans
              </h2>
              <p className="text-xs text-[#77758A]">
                Persisted in {source === "supabase" ? "Supabase PostgreSQL" : "Session Memory"} for permanent share links.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#77758A] hover:bg-slate-100 hover:text-[#21164F]"
            aria-label="Close saved plans"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
          {loading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-sm font-medium text-[#77758A]">
              <Loader2 className="h-4 w-4 animate-spin text-[#FFAA00]" /> Loading saved plans...
            </div>
          ) : plans.length === 0 ? (
            <div className="rounded-xl border border-[#ECE6D2] bg-white p-8 text-center space-y-2">
              <div className="text-sm font-bold text-[#21164F]">No saved plans yet</div>
              <p className="text-xs text-[#77758A]">
                Run a Council debate to save your first event blueprint to Supabase.
              </p>
            </div>
          ) : (
            plans.map((p) => (
              <Link
                key={p.id}
                href={`/share/${p.slug}`}
                onClick={onClose}
                className="block rounded-xl border border-[#ECE6D2] bg-white hover:border-[#FFAA00] p-4 shadow-2xs transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#21164F]">
                        {p.eventType} — {p.city || "India"}
                      </span>
                      {p.status === "approved" ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" /> Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                          <XCircle className="h-3 w-3" /> Not Approved
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#77758A]">
                      {p.guests} guests • Cap {formatInr(p.budgetInr)} •{" "}
                      {new Date(p.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-wider text-[#77758A]">
                        Survival
                      </div>
                      <div className="text-sm font-mono font-bold text-[#21164F]">
                        {p.score}/100
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#21164F] text-[#FFAA00] px-3 py-1.5 text-xs font-bold">
                      Open <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
