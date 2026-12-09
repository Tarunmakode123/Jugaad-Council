"use client";

import { ArrowUpRight } from "lucide-react";
import {
  BirthdayIcon,
  BudgetLockIcon,
  CollegeFestIcon,
  CorporateMeetupIcon,
  HousePartyIcon,
  MonsoonShieldIcon,
  ResilienceGaugeIcon,
  TechWorkshopIcon,
  WeddingSangeetIcon,
} from "@/components/shared/CustomIcons";
import { EventInput, EventType } from "@/lib/types";

interface EventShowcaseSectionProps {
  onSelectPreset: (preset: Partial<EventInput>) => void;
}

const EVENT_SHOWCASE: {
  type: EventType;
  title: string;
  desc: string;
  typicalBudget: string;
  preset: Partial<EventInput>;
  icon: typeof CollegeFestIcon;
}[] = [
  {
    type: "College Fest",
    title: "College Fests & Cultural Nights",
    desc: "Stage rigging, indie bands, food stalls, volunteer passes, and 10 PM sound permit checks.",
    typicalBudget: "₹1L – ₹3L est.",
    preset: {
      eventType: "College Fest",
      budgetInr: 150000,
      guests: 250,
      setting: "outdoor",
      venueCapacity: 300,
      notes: "Evening cultural night + indie band + food stalls on college lawn.",
    },
    icon: CollegeFestIcon,
  },
  {
    type: "Wedding / Sangeet",
    title: "Weddings, Sangeet & Mehendi",
    desc: "Catering per-plate math, shamiana rain backups, decor lighting, and contingency reserves.",
    typicalBudget: "₹3L – ₹10L+ est.",
    preset: {
      eventType: "Wedding / Sangeet",
      budgetInr: 500000,
      guests: 200,
      setting: "outdoor",
      venueCapacity: 250,
      notes: "Sangeet & Mehendi night with DJ, marigold floral decor, and veg dinner.",
    },
    icon: WeddingSangeetIcon,
  },
  {
    type: "Tech Workshop",
    title: "Tech Workshops & Hackathons",
    desc: "AV/mic checks, power/DG backup, Wi-Fi redundancy, registration desks, and tea/lunch buffers.",
    typicalBudget: "₹35K – ₹1.5L est.",
    preset: {
      eventType: "Tech Workshop",
      budgetInr: 60000,
      guests: 80,
      setting: "indoor",
      venueCapacity: 100,
      notes: "Full-day hands-on workshop with projector, Wi-Fi backup, and lunch.",
    },
    icon: TechWorkshopIcon,
  },
  {
    type: "Corporate Meetup",
    title: "Corporate Offsites & Mixers",
    desc: "Venue capacity verification, speaker timelines, hospitality leads, and vendor SLAs.",
    typicalBudget: "₹75K – ₹3L est.",
    preset: {
      eventType: "Corporate Meetup",
      budgetInr: 120000,
      guests: 100,
      setting: "indoor",
      venueCapacity: 120,
      notes: "Evening networking mixer with panel Q&A, AV mic setup, and hi-tea.",
    },
    icon: CorporateMeetupIcon,
  },
  {
    type: "Birthday Party",
    title: "Milestone Birthdays",
    desc: "Theme decor, per-guest catering splits, entertainment slots, and clean arrival buffers.",
    typicalBudget: "₹25K – ₹1.2L est.",
    preset: {
      eventType: "Birthday Party",
      budgetInr: 45000,
      guests: 50,
      setting: "indoor",
      venueCapacity: 65,
      notes: "Milestone birthday dinner with theme backdrop, cake table, and music.",
    },
    icon: BirthdayIcon,
  },
  {
    type: "House Party",
    title: "House Parties & Gatherings",
    desc: "Lean DIY budgets, noise/neighbour timing cutoffs, and quick setup checklists.",
    typicalBudget: "₹10K – ₹45K est.",
    preset: {
      eventType: "House Party",
      budgetInr: 20000,
      guests: 25,
      setting: "indoor",
      venueCapacity: 30,
      notes: "Cozy evening gathering with acoustic playlist, snacks, and 10 PM cutoff.",
    },
    icon: HousePartyIcon,
  },
];

const TRUST_PILLARS = [
  {
    icon: BudgetLockIcon,
    title: "Zero Blind Overspending",
    desc: "Deterministic code validators reject any draft that exceeds your INR cap by even ₹1.",
  },
  {
    icon: MonsoonShieldIcon,
    title: "Built for Indian Realities",
    desc: "Outdoor events are automatically checked for monsoon shamiana backups, DG power, and crowd safety.",
  },
  {
    icon: ResilienceGaugeIcon,
    title: "Stress-Tested 200 Times",
    desc: "Every approved plan runs through 200 seeded disruption trials to surface your top 3 weak points.",
  },
];

export function EventShowcaseSection({
  onSelectPreset,
}: EventShowcaseSectionProps) {
  return (
    <div className="border-t border-[#ECE6D2] bg-white/70">
      {/* Events We Plan */}
      <section id="events" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#B47800]">
              Events We Plan
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#21164F] mt-1">
              From campus fests to sangeet nights.
            </h2>
          </div>
          <p className="text-sm text-[#77758A] max-w-md">
            Click any event category to load it directly into the Council Studio above.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {EVENT_SHOWCASE.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => {
                  onSelectPreset(item.preset);
                  document
                    .getElementById("planner")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="group text-left rounded-2xl border border-[#ECE6D2] bg-[#FFFDF4] hover:bg-white hover:border-[#FFAA00] p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="h-10 w-10 rounded-xl bg-[#21164F] text-[#FFAA00] flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-mono font-semibold text-[#21164F]">
                      {item.typicalBudget}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#21164F] group-hover:text-[#171039]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#77758A] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#21164F] pt-2 border-t border-[#ECE6D2]">
                  <span>Plan this event</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FFAA00] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Why Jugaad Council */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
        <div className="rounded-2xl bg-[#21164F] text-white p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {TRUST_PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="space-y-2">
                <div className="h-9 w-9 rounded-lg bg-[#FFAA00]/15 text-[#FFAA00] flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">{p.title}</h3>
                <p className="text-sm text-indigo-200 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
