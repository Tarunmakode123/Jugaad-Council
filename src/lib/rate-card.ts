import { CityTier, EventInput, EventType, RateCardEntry } from "./types";

export const EVENT_TYPES: EventType[] = [
  "College Fest",
  "Tech Workshop",
  "Birthday Party",
  "Wedding / Sangeet",
  "Corporate Meetup",
  "House Party",
];

export const CITY_TIERS: CityTier[] = ["Tier 1", "Tier 2", "Tier 3"];

const TIER_1_CITIES = new Set([
  "mumbai",
  "delhi",
  "new delhi",
  "bengaluru",
  "bangalore",
  "hyderabad",
  "chennai",
  "kolkata",
  "pune",
  "ahmedabad",
  "gurugram",
  "gurgaon",
  "noida",
]);

const TIER_2_CITIES = new Set([
  "jaipur",
  "lucknow",
  "chandigarh",
  "indore",
  "bhopal",
  "kochi",
  "coimbatore",
  "nagpur",
  "surat",
  "vadodara",
  "patna",
  "bhubaneswar",
  "visakhapatnam",
  "vizag",
  "mysuru",
  "mysore",
  "dehradun",
  "guwahati",
]);

export function inferCityTier(city: string): CityTier {
  const norm = city.trim().toLowerCase();
  if (TIER_1_CITIES.has(norm)) return "Tier 1";
  if (TIER_2_CITIES.has(norm)) return "Tier 2";
  return "Tier 3";
}

export const DEFAULT_RATE_CARD: RateCardEntry[] = [
  // College Fest
  { eventType: "College Fest", cityTier: "Tier 1", venueBaseInr: 45000, cateringPerGuestInr: 320, decorAvInr: 40000, contingencyPct: 12 },
  { eventType: "College Fest", cityTier: "Tier 2", venueBaseInr: 25000, cateringPerGuestInr: 220, decorAvInr: 25000, contingencyPct: 12 },
  { eventType: "College Fest", cityTier: "Tier 3", venueBaseInr: 15000, cateringPerGuestInr: 160, decorAvInr: 15000, contingencyPct: 10 },

  // Tech Workshop
  { eventType: "Tech Workshop", cityTier: "Tier 1", venueBaseInr: 25000, cateringPerGuestInr: 450, decorAvInr: 15000, contingencyPct: 10 },
  { eventType: "Tech Workshop", cityTier: "Tier 2", venueBaseInr: 14000, cateringPerGuestInr: 300, decorAvInr: 10000, contingencyPct: 10 },
  { eventType: "Tech Workshop", cityTier: "Tier 3", venueBaseInr: 8000, cateringPerGuestInr: 220, decorAvInr: 6000, contingencyPct: 10 },

  // Birthday Party
  { eventType: "Birthday Party", cityTier: "Tier 1", venueBaseInr: 20000, cateringPerGuestInr: 650, decorAvInr: 18000, contingencyPct: 10 },
  { eventType: "Birthday Party", cityTier: "Tier 2", venueBaseInr: 12000, cateringPerGuestInr: 450, decorAvInr: 12000, contingencyPct: 10 },
  { eventType: "Birthday Party", cityTier: "Tier 3", venueBaseInr: 7000, cateringPerGuestInr: 320, decorAvInr: 8000, contingencyPct: 10 },

  // Wedding / Sangeet
  { eventType: "Wedding / Sangeet", cityTier: "Tier 1", venueBaseInr: 180000, cateringPerGuestInr: 1400, decorAvInr: 120000, contingencyPct: 15 },
  { eventType: "Wedding / Sangeet", cityTier: "Tier 2", venueBaseInr: 110000, cateringPerGuestInr: 950, decorAvInr: 75000, contingencyPct: 15 },
  { eventType: "Wedding / Sangeet", cityTier: "Tier 3", venueBaseInr: 65000, cateringPerGuestInr: 650, decorAvInr: 45000, contingencyPct: 12 },

  // Corporate Meetup
  { eventType: "Corporate Meetup", cityTier: "Tier 1", venueBaseInr: 35000, cateringPerGuestInr: 750, decorAvInr: 22000, contingencyPct: 10 },
  { eventType: "Corporate Meetup", cityTier: "Tier 2", venueBaseInr: 20000, cateringPerGuestInr: 500, decorAvInr: 14000, contingencyPct: 10 },
  { eventType: "Corporate Meetup", cityTier: "Tier 3", venueBaseInr: 12000, cateringPerGuestInr: 380, decorAvInr: 9000, contingencyPct: 10 },

  // House Party
  { eventType: "House Party", cityTier: "Tier 1", venueBaseInr: 5000, cateringPerGuestInr: 550, decorAvInr: 8000, contingencyPct: 10 },
  { eventType: "House Party", cityTier: "Tier 2", venueBaseInr: 3000, cateringPerGuestInr: 400, decorAvInr: 5000, contingencyPct: 10 },
  { eventType: "House Party", cityTier: "Tier 3", venueBaseInr: 2000, cateringPerGuestInr: 300, decorAvInr: 3500, contingencyPct: 10 },
];

export function lookupRateCard(
  rateCard: RateCardEntry[],
  eventType: EventType,
  cityTier: CityTier
): RateCardEntry {
  return (
    rateCard.find((r) => r.eventType === eventType && r.cityTier === cityTier) ??
    DEFAULT_RATE_CARD.find((r) => r.eventType === eventType && r.cityTier === cityTier) ??
    DEFAULT_RATE_CARD[0]
  );
}

export function estimateBaselineCostInr(input: EventInput, entry: RateCardEntry): number {
  const base = entry.venueBaseInr + entry.decorAvInr + input.guests * entry.cateringPerGuestInr;
  return Math.round(base * (1 + entry.contingencyPct / 100));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}
