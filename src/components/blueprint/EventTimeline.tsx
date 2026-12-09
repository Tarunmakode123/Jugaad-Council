"use client";

import { Clock, User } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { ScheduleSlot } from "@/lib/types";

interface EventTimelineProps {
  schedule: ScheduleSlot[];
}

export function EventTimeline({ schedule }: EventTimelineProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl border border-[#ECE6D2] bg-white p-6 shadow-xs space-y-5">
      <div className="border-b border-[#ECE6D2] pb-3">
        <h3 className="text-base font-bold text-[#21164F]">{t.scheduleTitle}</h3>
        <p className="text-xs text-[#77758A]">
          {t.scheduleSub}
        </p>
      </div>

      <div className="relative pl-5 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#ECE6D2]">
        {schedule.map((slot, idx) => {
          const [start, end] = slot.time.split("-").map((s) => s.trim());
          return (
            <div key={idx} className="relative">
              <span className="absolute -left-[17px] top-1.5 h-3 w-3 rounded-full border-2 border-[#21164F] bg-[#FFAA00]" />
              <div className="rounded-xl border border-[#ECE6D2] bg-[#FFFDF4]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#21164F] text-[#F4D96A] font-mono text-xs font-bold px-2.5 py-0.5">
                      <Clock className="h-3 w-3" />
                      {start && end ? `${start} → ${end}` : slot.time}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#77758A]">
                      <User className="h-3 w-3" /> {slot.owner}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#21164F]">{slot.activity}</div>
                </div>

                <span className="self-start sm:self-center shrink-0 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                  +{slot.buffer_mins} min buffer
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
