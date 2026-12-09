"use client";

import { Info, RotateCcw, X } from "lucide-react";
import { CITY_TIERS, DEFAULT_RATE_CARD, EVENT_TYPES, formatInr } from "@/lib/rate-card";
import { CityTier, EventType, RateCardEntry } from "@/lib/types";

interface RateCardModalProps {
  open: boolean;
  onClose: () => void;
  rateCard: RateCardEntry[];
  onChange: (next: RateCardEntry[]) => void;
  activeEventType: EventType;
  activeCityTier: CityTier;
}

export function RateCardModal({
  open,
  onClose,
  rateCard,
  onChange,
  activeEventType,
  activeCityTier,
}: RateCardModalProps) {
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171039]/60 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-card-title"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#FFFDF4] border border-[#ECE6D2] shadow-2xl overflow-hidden">
        <div className="h-1 w-full marigold-strip" />
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#ECE6D2] bg-white">
          <div>
            <h2 id="rate-card-title" className="text-lg font-bold text-[#21164F]">
              Editable INR Rate Card
            </h2>
            <p className="text-xs text-[#77758A] mt-0.5">
              Customize baseline assumptions by event type and city tier. Nuksdaar uses these to challenge unrealistic budgets.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_RATE_CARD)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE6D2] bg-[#FFFDF4] px-3 py-1.5 text-xs font-semibold text-[#21164F] hover:bg-amber-50 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#77758A] hover:bg-slate-100 hover:text-[#21164F] transition"
              aria-label="Close rate card"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="px-6 py-3 bg-amber-50/70 border-b border-amber-200/70 flex items-center gap-2 text-xs text-[#21164F]">
          <Info className="h-4 w-4 text-[#FFAA00] shrink-0" />
          <span>
            These values are planning estimates. Actual prices depend on vendors, location, dates, and requirements.
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {EVENT_TYPES.map((evType) => {
            const isSelectedEvent = evType === activeEventType;
            return (
              <div
                key={evType}
                className={`rounded-xl border p-4 transition ${
                  isSelectedEvent
                    ? "border-[#FFAA00] bg-white shadow-xs"
                    : "border-[#ECE6D2] bg-white/80"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#21164F]">{evType}</h3>
                  {isSelectedEvent && (
                    <span className="rounded-md bg-[#21164F] text-[#F4D96A] px-2 py-0.5 text-[11px] font-semibold">
                      Active Event
                    </span>
                  )}
                </div>
                <div className="space-y-2.5">
                  {CITY_TIERS.map((tier) => {
                    const row = rateCard.find(
                      (r) => r.eventType === evType && r.cityTier === tier
                    );
                    if (!row) return null;
                    const isActive = isSelectedEvent && tier === activeCityTier;
                    return (
                      <div
                        key={tier}
                        className={`grid grid-cols-2 sm:grid-cols-5 gap-3 items-center rounded-lg p-3 border ${
                          isActive
                            ? "border-[#21164F]/30 bg-[#21164F]/[0.03]"
                            : "border-slate-200/80 bg-[#FFFDF4]/60"
                        }`}
                      >
                        <div className="col-span-2 sm:col-span-1">
                          <span className="text-xs font-bold text-[#21164F]">{tier}</span>
                          {isActive && (
                            <span className="block text-[10px] font-semibold text-[#FFAA00]">
                              Selected Tier
                            </span>
                          )}
                        </div>
                        <label className="text-[11px] font-medium text-[#77758A]">
                          Venue Base (₹)
                          <input
                            type="number"
                            value={row.venueBaseInr}
                            onChange={(e) =>
                              updateField(evType, tier, "venueBaseInr", Number(e.target.value))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-[#21164F] focus:border-[#21164F] focus:outline-none"
                          />
                        </label>
                        <label className="text-[11px] font-medium text-[#77758A]">
                          Food / Guest (₹)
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
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-[#21164F] focus:border-[#21164F] focus:outline-none"
                          />
                        </label>
                        <label className="text-[11px] font-medium text-[#77758A]">
                          Decor, AV &amp; Ent. (₹)
                          <input
                            type="number"
                            value={row.decorAvInr}
                            onChange={(e) =>
                              updateField(evType, tier, "decorAvInr", Number(e.target.value))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-[#21164F] focus:border-[#21164F] focus:outline-none"
                          />
                        </label>
                        <label className="text-[11px] font-medium text-[#77758A]">
                          Contingency (%)
                          <input
                            type="number"
                            value={row.contingencyPct}
                            onChange={(e) =>
                              updateField(evType, tier, "contingencyPct", Number(e.target.value))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-[#21164F] focus:border-[#21164F] focus:outline-none"
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#77758A] mt-2">
                  Estimated 100-guest benchmark ({activeCityTier}):{" "}
                  <span className="font-semibold text-[#21164F]">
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
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
