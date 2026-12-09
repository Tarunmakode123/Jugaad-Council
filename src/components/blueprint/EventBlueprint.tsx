"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Plus,
  Printer,
  Share2,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { formatInr } from "@/lib/rate-card";
import { runResilienceSimulation } from "@/lib/simulation";
import { KaryakartaOutput, PlanRecord } from "@/lib/types";
import { BudgetBreakdown } from "./BudgetBreakdown";
import { EventTimeline } from "./EventTimeline";
import { ExecutionChecklist } from "./ExecutionChecklist";
import { RiskRegister } from "./RiskRegister";
import { SurvivalScore } from "./SurvivalScore";

interface EventBlueprintProps {
  plan: PlanRecord;
  onViewCouncil?: () => void;
  onStartNew?: () => void;
}

export function EventBlueprint({
  plan,
  onViewCouncil,
  onStartNew,
}: EventBlueprintProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const { t } = useLanguage();

  const [useWhatIf, setUseWhatIf] = useState(false);
  const [whatIfContingencyPct, setWhatIfContingencyPct] = useState(10);
  const [whatIfBufferMins, setWhatIfBufferMins] = useState(15);
  const [whatIfRainBackup, setWhatIfRainBackup] = useState(true);

  const liveSimulation = useMemo(() => {
    if (!useWhatIf) return plan.simulation;
    const baseTotal = plan.finalPlan.budget.items.reduce((s, i) => s + i.amount, 0);
    const nonContingency = plan.finalPlan.budget.items.filter(
      (i) => !/(contingency|buffer|reserve)/i.test(i.category)
    );
    const contingencyAmt = Math.round((baseTotal * whatIfContingencyPct) / 100);
    const modifiedPlan: KaryakartaOutput = {
      ...plan.finalPlan,
      schedule: plan.finalPlan.schedule.map((s) => ({
        ...s,
        buffer_mins: whatIfBufferMins,
      })),
      budget: {
        ...plan.finalPlan.budget,
        items: [
          ...nonContingency,
          {
            category: "Contingency & Buffer",
            amount: contingencyAmt,
            is_estimate: true,
            note: "What-If slider override",
          },
        ],
      },
      checklist: whatIfRainBackup
        ? [
            ...plan.finalPlan.checklist,
            {
              id: "whatif-rain",
              item: "Waterproof shamiana / rain tarp + DG power backup",
              category: "What-If",
              due_before_hrs: 24,
              critical: true,
            },
          ]
        : plan.finalPlan.checklist.filter(
            (c) => !/(rain|weather|tarp|pandal|shamiana)/i.test(c.item)
          ),
    };
    return runResilienceSimulation(plan.id, plan.input, modifiedPlan);
  }, [plan, useWhatIf, whatIfContingencyPct, whatIfBufferMins, whatIfRainBackup]);

  const handleCopyShare = async () => {
    const url = `${window.location.origin}/share/${plan.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleCopySummary = async () => {
    const lines = [
      `Jugaad Council — ${plan.input.eventType} (${plan.input.city})`,
      `Date: ${plan.input.date} | Guests: ${plan.input.guests} | Cap: ${formatInr(plan.input.budgetInr)}`,
      `Estimated Plan Total: ${formatInr(plan.finalPlan.budget.total)}`,
      `Survival Score: ${liveSimulation.score}/100 (${liveSimulation.passedTrials}/200 simulated trials)`,
      "",
      "Schedule:",
      ...plan.finalPlan.schedule.map((s) => `- ${s.time}: ${s.activity} (${s.owner})`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jugaad-council-${plan.slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Summary Banner */}
      <div className="rounded-2xl bg-[#171039] text-white p-6 shadow-lg border border-[#21164F] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {plan.status === "approved" ? (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {t.councilApproved}
                </span>
              ) : plan.status === "sample" ? (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FFAA00] px-2.5 py-1 text-xs font-bold text-[#171039]">
                  <Sparkles className="h-3.5 w-3.5" /> {t.sampleBadge}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-bold text-white">
                  <XCircle className="h-3.5 w-3.5" /> {t.notApproved}
                </span>
              )}

              {plan.capacityStatus === "capacity not checked" && (
                <span className="inline-flex items-center gap-1 rounded-md bg-white/10 border border-white/20 px-2.5 py-1 text-xs font-medium text-[#F4D96A]">
                  <AlertTriangle className="h-3.5 w-3.5" /> {t.capNotChecked}
                </span>
              )}

              {!plan.isSample && (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 text-xs font-medium text-emerald-200">
                  <Database className="h-3.5 w-3.5" /> Saved to Cloud ✓
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {plan.input.eventType} — {plan.input.city}
            </h1>

            <p className="text-xs sm:text-sm text-indigo-200">
              {plan.input.date} • {plan.input.guests} guests •{" "}
              <span className="capitalize">{plan.input.setting}</span> • Approved Estimate:{" "}
              <strong className="text-[#FFAA00]">
                {formatInr(plan.finalPlan.budget.total)}
              </strong>{" "}
              (Cap: {formatInr(plan.input.budgetInr)})
            </p>
          </div>

          {/* Working Action Buttons */}
          <div className="no-print grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
            {onViewCouncil && (
              <button
                type="button"
                onClick={onViewCouncil}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white border border-white/15 transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> {t.councilDebateBtn}
              </button>
            )}

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white border border-white/15 transition"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> {t.copiedSummary}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> {t.copySummary}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white border border-white/15 transition"
            >
              <Download className="h-3.5 w-3.5" /> {t.exportJson}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white border border-white/15 transition"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>

            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFAA00] hover:bg-[#f5b638] px-3.5 py-2 text-xs font-bold text-[#171039] transition"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5" /> {t.linkCopied}
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" /> {t.sharePlan}
                </>
              )}
            </button>

            {onStartNew && (
              <button
                type="button"
                onClick={onStartNew}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#171039] hover:bg-indigo-50 px-3.5 py-2 text-xs font-bold transition"
              >
                <Plus className="h-3.5 w-3.5" /> {t.startAnother}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Survival Score & Top 3 Vulnerabilities */}
      <SurvivalScore
        simulation={liveSimulation}
        useWhatIf={useWhatIf}
        onToggleWhatIf={setUseWhatIf}
        whatIfContingencyPct={whatIfContingencyPct}
        onChangeContingency={setWhatIfContingencyPct}
        whatIfBufferMins={whatIfBufferMins}
        onChangeBuffer={setWhatIfBufferMins}
        whatIfRainBackup={whatIfRainBackup}
        onChangeRainBackup={setWhatIfRainBackup}
      />

      {/* Budget & Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6">
          <BudgetBreakdown
            items={plan.finalPlan.budget.items}
            budgetCapInr={plan.input.budgetInr}
          />
        </div>
        <div className="lg:col-span-6">
          <EventTimeline schedule={plan.finalPlan.schedule} />
        </div>
      </div>

      {/* Interactive Checklist */}
      <ExecutionChecklist items={plan.finalPlan.checklist} />

      {/* Risk Register */}
      <RiskRegister
        checks={plan.finalReview.code_checks}
        objections={plan.finalReview.objections}
      />
    </div>
  );
}
