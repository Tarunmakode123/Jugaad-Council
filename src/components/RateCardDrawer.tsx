"use client";

import { RotateCcw, X } from "lucide-react";
import { CITY_TIERS, DEFAULT_RATE_CARD, EVENT_TYPES, formatInr } from "@/lib/rate-card";
import { CityTier, EventType, RateCardEntry } from "@/lib/types";

interface RateCardDrawerProps {
  open: boolean;
  onClose: () => void;
  rateCard: RateCardEntry[];
  onChange: (next: RateCardEntry[]) => void;
  activeEventType: EventType;
  activeCityTier: CityTier;
}

export function RateCardDrawer({
  open,
  onClose,
  rateCard,
  onChange,
  activeEventType,
  activeCityTier,
}: RateCardDrawerProps) {
  if (!open) return null;

  const updateField = (
    eventType: EventType,
    cityTier: CityTier,
    field: keyof Omit<RateCardEntry, "eventType" | "cityTier">,
    val: number
  ) => {
    const next = rateCard.map((entry) =>
      entry.eventType === eventType && entry.cityTier === cityTier
        ? { ...entry, [field]: Math.max(0, val) }
        : entry
    );
    onChange(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-[#FFFDF5] h-full overflow-y-auto shadow-2xl border-l-4 border-amber-500 p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-amber-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#1A1446]">
              Editable INR Rate Card (Estimates)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              All values are estimated benchmarks used by Nuksdaar to challenge unrealistic budgets.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_RATE_CARD)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-100 hover:text-[#1A1446]"
              aria-label="Close rate card"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-5">
          {EVENT_TYPES.map((evType) => (
            <div
              key={evType}
              className={`rounded-xl border p-4 ${
                evType === activeEventType
                  ? "border-amber-500 bg-amber-50/60"
                  : "border-amber-200 bg-white"
              }`}
            >
              <h3 className="font-bold text-sm text-[#1A1446] mb-3 flex items-center justify-between">
                <span>{evType}</span>
                {evType === activeEventType && (
                  <span className="text-[11px] bg-amber-500 text-white px-2 py-0.5 rounded-full">
                    Selected
                  </span>
                )}
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {CITY_TIERS.map((tier) => {
                  const row = rateCard.find(
                    (r) => r.eventType === evType && r.cityTier === tier
                  );
                  if (!row) return null;
                  const isActive =
                    evType === activeEventType && tier === activeCityTier;
                  return (
                    <div
                      key={tier}
                      className={`grid grid-cols-2 sm:grid-cols-5 gap-2 items-center rounded-lg p-2.5 border ${
                        isActive
                          ? "border-indigo-500 bg-indigo-50/60"
                          : "border-slate-200 bg-slate-50/40"
                      }`}
                    >
                      <div className="col-span-2 sm:col-span-1 font-semibold text-xs text-[#1A1446]">
                        {tier}
                        {isActive && (
                          <span className="block text-[10px] text-indigo-700 font-medium">
                            Active Tier
                          </span>
                        )}
                      </div>
                      <label className="text-[11px] text-slate-600">
                        Venue Base (₹)
                        <input
                          type="number"
                          value={row.venueBaseInr}
                          onChange={(e) =>
                            updateField(evType, tier, "venueBaseInr", Number(e.target.value))
                          }
                          className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono text-[#1A1446]"
                        />
                      </label>
                      <label className="text-[11px] text-slate-600">
                        Plate / Guest (₹)
                        <input
                          type="number"
                          value={row.cateringPerGuestInr}
                          onChange={(e) =>
                            updateField(
                              evType,
                              tier,
                              "cateringPerGuestInr",
                              Number(e.target.value)
                            )
                          }
                          className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono text-[#1A1446]"
                        />
                      </label>
                      <label className="text-[11px] text-slate-600">
                        Decor & AV (₹)
                        <input
                          type="number"
                          value={row.decorAvInr}
                          onChange={(e) =>
                            updateField(evType, tier, "decorAvInr", Number(e.target.value))
                          }
                          className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono text-[#1A1446]"
                        />
                      </label>
                      <label className="text-[11px] text-slate-600">
                        Contingency (%)
                        <input
                          type="number"
                          value={row.contingencyPct}
                          onChange={(e) =>
                            updateField(evType, tier, "contingencyPct", Number(e.target.value))
                          }
                          className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono text-[#1A1446]"
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Est. 100 guests ({activeCityTier}):{" "}
                {(() => {
                  const r = rateCard.find(
                    (x) => x.eventType === evType && x.cityTier === activeCityTier
                  );
                  if (!r) return "—";
                  const est =
                    (r.venueBaseInr + r.decorAvInr + 100 * r.cateringPerGuestInr) *
                    (1 + r.contingencyPct / 100);
                  return formatInr(est);
                })()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
