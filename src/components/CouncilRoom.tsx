"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  GitCompare,
  IndianRupee,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { formatInr } from "@/lib/rate-card";
import { runResilienceSimulation } from "@/lib/simulation";
import { KaryakartaOutput, PlanRecord } from "@/lib/types";

interface CouncilRoomProps {
  plan: PlanRecord;
  onReset?: () => void;
}

type TabKey = "council" | "schedule" | "budget" | "checklist" | "resilience";

export function CouncilRoom({ plan, onReset }: CouncilRoomProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("council");
  const [selectedRound, setSelectedRound] = useState<number>(
    plan.rounds[plan.rounds.length - 1]?.round ?? 1
  );
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // P2 What-If Sliders for live resilience re-simulation
  const [whatIfContingencyPct, setWhatIfContingencyPct] = useState<number>(10);
  const [whatIfBufferMins, setWhatIfBufferMins] = useState<number>(15);
  const [whatIfRainBackup, setWhatIfRainBackup] = useState<boolean>(true);
  const [useWhatIf, setUseWhatIf] = useState<boolean>(false);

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
    const shareUrl = `${window.location.origin}/share/${plan.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSpeakDebate = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const lines: string[] = [];
    for (const r of plan.rounds) {
      lines.push(`Round ${r.round}. Sutradhar says: ${r.sutradhar.brief_to_workhorse}`);
      lines.push(
        `Karyakarta planned ${r.karyakarta.schedule.length} schedule blocks totaling ${r.karyakarta.budget.total} rupees.`
      );
      if (r.nuksdaar.approved) {
        lines.push(`Nuksdaar approved Round ${r.round}!`);
      } else {
        lines.push(
          `Nuksdaar objected: ${r.nuksdaar.objections.map((o) => o.issue).join(". ")}`
        );
      }
    }

    const utter = new SpeechSynthesisUtterance(lines.join(" "));
    utter.lang = "en-IN";
    utter.rate = 1.02;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const activeRoundObj =
    plan.rounds.find((r) => r.round === selectedRound) ??
    plan.rounds[plan.rounds.length - 1];

  const statusBadge =
    plan.status === "approved" ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-xs">
        <CheckCircle2 className="h-3.5 w-3.5" /> Council Approved
      </span>
    ) : plan.status === "sample" ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-[#1A1446] shadow-xs">
        <Sparkles className="h-3.5 w-3.5" /> Sample plan
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-xs">
        <XCircle className="h-3.5 w-3.5" /> Not approved (Max 3 rounds reached)
      </span>
    );

  return (
    <div className="space-y-6">
      {/* Summary Header Card */}
      <div className="rounded-2xl bg-[#1A1446] text-white p-5 sm:p-6 shadow-lg border-b-4 border-amber-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {statusBadge}
              {plan.isSample && plan.status !== "sample" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-400 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
                  Sample plan
                </span>
              )}
              {plan.capacityStatus === "capacity not checked" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/60 px-2.5 py-0.5 text-xs font-medium text-amber-200">
                  <AlertTriangle className="h-3 w-3" /> capacity not checked
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-amber-300">
              {plan.input.eventType} — {plan.input.city} ({plan.input.cityTier})
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 mt-1">
              {plan.input.date} • {plan.input.guests} guests •{" "}
              <span className="capitalize">{plan.input.setting}</span> • Budget Cap:{" "}
              <span className="font-bold text-amber-300">
                {formatInr(plan.input.budgetInr)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl bg-[#2D236B] border border-amber-400/40 px-4 py-2 text-center">
              <div className="text-[10px] uppercase tracking-wider text-amber-200">
                Resilience Score
              </div>
              <div className="text-2xl font-black text-amber-400">
                {liveSimulation.score}
                <span className="text-xs font-semibold text-indigo-200">/100</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSpeakDebate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1A1446] font-bold px-3.5 py-2.5 text-xs transition"
            >
              {speaking ? (
                <>
                  <VolumeX className="h-4 w-4" /> Stop Audio
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" /> Hear Debate
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold px-3.5 py-2.5 text-xs border border-white/20 transition"
            >
              <Copy className="h-4 w-4" />
              {copied ? "Copied Link!" : "Share Link"}
            </button>

            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold px-3 py-2.5 text-xs border border-white/20 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" /> New Event
              </button>
            )}
          </div>
        </div>

        {/* Unresolved blockers banner if Not Approved */}
        {plan.status === "not_approved" && plan.finalReview.objections.length > 0 && (
          <div className="mt-4 rounded-xl bg-rose-950/70 border border-rose-400/60 p-3 text-xs text-rose-100">
            <strong className="text-rose-300">Remaining Blockers after 3 Rounds:</strong>{" "}
            {plan.finalReview.objections.map((o) => o.issue).join(" | ")}
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-amber-200 pb-2">
        {(
          [
            { key: "council", label: "Council Room", icon: ArrowRightLeft },
            { key: "schedule", label: "Schedule", icon: Clock },
            { key: "budget", label: "Budget (Est.)", icon: IndianRupee },
            { key: "checklist", label: "Checklist", icon: ClipboardCheck },
            { key: "resilience", label: "200-Trial Resilience", icon: ShieldAlert },
          ] as const
        ).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition ${
              activeTab === key
                ? "bg-[#1A1446] text-amber-300 shadow-sm"
                : "bg-amber-100/70 text-[#1A1446] hover:bg-amber-200"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: COUNCIL ROOM + ROUND DIFF */}
      {activeTab === "council" && activeRoundObj && (
        <div className="space-y-5">
          {/* Round selector pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Debate Rounds:
            </span>
            {plan.rounds.map((r) => (
              <button
                key={r.round}
                type="button"
                onClick={() => setSelectedRound(r.round)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                  selectedRound === r.round
                    ? "bg-amber-500 text-[#1A1446] border-amber-600"
                    : "bg-white text-[#1A1446] border-amber-200 hover:bg-amber-50"
                }`}
              >
                Round {r.round}
                {r.nuksdaar.approved ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-rose-600" />
                )}
              </button>
            ))}
          </div>

          {/* Round Diff Card (Round 2+) */}
          {activeRoundObj.diffFromPrev && (
            <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#1A1446] mb-2">
                <GitCompare className="h-4 w-4 text-indigo-700" />
                Round {activeRoundObj.round - 1} → Round {activeRoundObj.round} Diff
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-white p-3 border border-indigo-100">
                  <div className="font-bold text-slate-600 mb-1">Budget Change</div>
                  <div
                    className={`text-base font-black ${
                      activeRoundObj.diffFromPrev.budgetDeltaInr <= 0
                        ? "text-emerald-700"
                        : "text-rose-600"
                    }`}
                  >
                    {activeRoundObj.diffFromPrev.budgetDeltaInr <= 0 ? "" : "+"}
                    {formatInr(activeRoundObj.diffFromPrev.budgetDeltaInr)}
                  </div>
                </div>
                <div className="rounded-xl bg-white p-3 border border-indigo-100">
                  <div className="font-bold text-slate-600 mb-1">
                    Added Checklist ({activeRoundObj.diffFromPrev.addedChecklist.length})
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {activeRoundObj.diffFromPrev.addedChecklist.slice(0, 3).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-white p-3 border border-indigo-100">
                  <div className="font-bold text-slate-600 mb-1">
                    Addressed Objections ({activeRoundObj.diffFromPrev.resolvedObjections.length})
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {activeRoundObj.diffFromPrev.resolvedObjections.slice(0, 2).map((obj, i) => (
                      <li key={i}>{obj}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* 3 Agent Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Sutradhar */}
            <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-amber-100 pb-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                    Mastermind
                  </span>
                  <h3 className="text-base font-extrabold text-[#1A1446]">Sutradhar</h3>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  {activeRoundObj.sutradhar.tasks.length} Tasks
                </span>
              </div>
              <p className="text-xs text-slate-700 bg-amber-50/70 rounded-lg p-2.5 border border-amber-100 mb-3">
                <strong>Brief:</strong> {activeRoundObj.sutradhar.brief_to_workhorse}
              </p>
              <ul className="space-y-2 text-xs">
                {activeRoundObj.sutradhar.tasks.slice(0, 5).map((t) => (
                  <li key={t.id} className="flex items-start justify-between gap-2">
                    <span className="text-slate-800">{t.title}</span>
                    <span className="shrink-0 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-900">
                      {t.priority}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Karyakarta */}
            <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-amber-100 pb-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                    Workhorse
                  </span>
                  <h3 className="text-base font-extrabold text-[#1A1446]">Karyakarta</h3>
                </div>
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900">
                  {formatInr(activeRoundObj.karyakarta.budget.total)} (Est.)
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="font-bold text-slate-600">
                  Schedule ({activeRoundObj.karyakarta.schedule.length} blocks)
                </div>
                {activeRoundObj.karyakarta.schedule.slice(0, 4).map((s, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 border border-slate-100"
                  >
                    <span className="font-mono text-[11px] text-indigo-800">{s.time}</span>
                    <span className="truncate ml-2 text-slate-800">{s.activity}</span>
                  </div>
                ))}
                <div className="font-bold text-slate-600 pt-1">
                  Checklist: {activeRoundObj.karyakarta.checklist.length} items
                </div>
              </div>
            </div>

            {/* Nuksdaar */}
            <div
              className={`rounded-2xl border p-4 shadow-xs ${
                activeRoundObj.nuksdaar.approved
                  ? "border-emerald-300 bg-emerald-50/40"
                  : "border-rose-300 bg-rose-50/40"
              }`}
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                    Devil&apos;s Advocate
                  </span>
                  <h3 className="text-base font-extrabold text-[#1A1446]">Nuksdaar</h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    activeRoundObj.nuksdaar.approved
                      ? "bg-emerald-600 text-white"
                      : "bg-rose-600 text-white"
                  }`}
                >
                  {activeRoundObj.nuksdaar.approved ? "APPROVED" : "REJECTED"}
                </span>
              </div>

              <div className="space-y-1.5 mb-3">
                {activeRoundObj.nuksdaar.code_checks.map((chk, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-xs">
                    {chk.passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-bold">{chk.rule}:</span>{" "}
                      <span className="text-slate-700">{chk.detail}</span>
                    </div>
                  </div>
                ))}
              </div>

              {activeRoundObj.nuksdaar.objections.length > 0 && (
                <div className="space-y-2 border-t border-black/10 pt-2">
                  <div className="text-[11px] font-bold uppercase text-rose-800">
                    Objections
                  </div>
                  {activeRoundObj.nuksdaar.objections.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-lg bg-white p-2 border border-rose-200 text-xs"
                    >
                      <div className="font-bold text-rose-700">{o.issue}</div>
                      <div className="text-slate-600 mt-0.5">Fix: {o.fix_hint}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCHEDULE */}
      {activeTab === "schedule" && (
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-lg font-extrabold text-[#1A1446]">Event Day Schedule</h3>
          <div className="divide-y divide-amber-100">
            {plan.finalPlan.schedule.map((slot, idx) => (
              <div
                key={idx}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-[#1A1446] text-amber-300 font-mono text-xs font-bold px-3 py-1.5">
                    {slot.time}
                  </span>
                  <div>
                    <div className="font-bold text-sm text-[#1A1446]">{slot.activity}</div>
                    <div className="text-xs text-slate-600">Owner: {slot.owner}</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5 self-start sm:self-center">
                  +{slot.buffer_mins} min buffer
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: BUDGET */}
      {activeTab === "budget" && (
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[#1A1446]">
                Estimated INR Budget Split
              </h3>
              <p className="text-xs text-slate-600">
                All prices are estimates. Hard cap: {formatInr(plan.input.budgetInr)}.
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Total Planned (Estimated)</div>
              <div className="text-xl font-black text-[#1A1446]">
                {formatInr(plan.finalPlan.budget.total)}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-amber-200 text-slate-600">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Note</th>
                  <th className="py-2 text-right">Amount (Est.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {plan.finalPlan.budget.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-3 font-bold text-[#1A1446]">
                      {item.category}
                      <span className="ml-2 text-[10px] font-semibold bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded">
                        Estimated
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 text-xs">{item.note}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-[#1A1446]">
                      {formatInr(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CHECKLIST */}
      {activeTab === "checklist" && (
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-lg font-extrabold text-[#1A1446]">
            Operational Checklist ({plan.finalPlan.checklist.length} items)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {plan.finalPlan.checklist.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-amber-100 bg-amber-50/40 p-3 flex items-start justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-xs sm:text-sm text-[#1A1446]">
                    {c.item}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {c.category} • Due {c.due_before_hrs}h before event
                  </div>
                </div>
                {c.critical && (
                  <span className="shrink-0 rounded-full bg-rose-100 text-rose-800 px-2 py-0.5 text-[10px] font-bold">
                    Critical
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: 200-TRIAL RESILIENCE SIMULATION + WHAT-IF SLIDERS */}
      {activeTab === "resilience" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#1A1446] text-white p-5 flex flex-col justify-between">
              <div>
                <div className="text-xs uppercase tracking-wider text-amber-300 font-bold">
                  Scenario Resilience Score
                </div>
                <div className="text-5xl font-black text-amber-400 mt-2">
                  {liveSimulation.score}%
                </div>
                <p className="text-xs text-indigo-200 mt-2">
                  {liveSimulation.passedTrials} / {liveSimulation.totalTrials} simulated
                  disruptions survived (Seeded PRNG:{" "}
                  <span className="font-mono">{liveSimulation.seed}</span>)
                </p>
              </div>
              <div className="mt-4 text-[11px] text-indigo-200 border-t border-white/10 pt-2">
                Computed live from 200 weighted Indian event trials — never hardcoded.
              </div>
            </div>

            <div className="md:col-span-2 rounded-2xl border border-amber-200 bg-white p-5">
              <h3 className="text-base font-extrabold text-[#1A1446] mb-3">
                Top 3 Weak Points
              </h3>
              {liveSimulation.topWeakPoints.length === 0 ? (
                <p className="text-sm text-emerald-700 font-semibold">
                  Zero critical weak points detected across 200 trials!
                </p>
              ) : (
                <div className="space-y-3">
                  {liveSimulation.topWeakPoints.map((wp, idx) => (
                    <div
                      key={wp.category}
                      className="rounded-xl border border-rose-200 bg-rose-50/50 p-3"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-rose-900">
                        <span>
                          #{idx + 1} {wp.label}
                        </span>
                        <span>
                          Failed {wp.failures} / {wp.trials} trials
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 mt-1">{wp.mitigationHint}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* What-If Sliders */}
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-700" />
                <h3 className="text-sm font-extrabold text-[#1A1446]">
                  What-If Resilience Stress Tester
                </h3>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#1A1446] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useWhatIf}
                  onChange={(e) => setUseWhatIf(e.target.checked)}
                  className="rounded accent-[#1A1446]"
                />
                Enable What-If Overrides
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <label className="block">
                <span className="font-bold text-slate-700">
                  Contingency Reserve: {whatIfContingencyPct}%
                </span>
                <input
                  type="range"
                  min={0}
                  max={25}
                  value={whatIfContingencyPct}
                  onChange={(e) => {
                    setWhatIfContingencyPct(Number(e.target.value));
                    setUseWhatIf(true);
                  }}
                  className="w-full mt-2 accent-amber-500"
                />
              </label>

              <label className="block">
                <span className="font-bold text-slate-700">
                  Schedule Buffer: {whatIfBufferMins} mins
                </span>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={5}
                  value={whatIfBufferMins}
                  onChange={(e) => {
                    setWhatIfBufferMins(Number(e.target.value));
                    setUseWhatIf(true);
                  }}
                  className="w-full mt-2 accent-amber-500"
                />
              </label>

              <label className="flex items-center gap-2 pt-2 font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={whatIfRainBackup}
                  onChange={(e) => {
                    setWhatIfRainBackup(e.target.checked);
                    setUseWhatIf(true);
                  }}
                  className="rounded accent-amber-500"
                />
                Include Shamiana Rain & DG Power Backup
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
