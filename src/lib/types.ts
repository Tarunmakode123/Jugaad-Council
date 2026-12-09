export type EventType =
  | "College Fest"
  | "Tech Workshop"
  | "Birthday Party"
  | "Wedding / Sangeet"
  | "Corporate Meetup"
  | "House Party";

export type CityTier = "Tier 1" | "Tier 2" | "Tier 3";
export type EventSetting = "indoor" | "outdoor" | "mixed";
export type AppLanguage = "en" | "hinglish" | "hi";

export interface EventInput {
  eventType: EventType;
  date: string; // YYYY-MM-DD
  budgetInr: number;
  guests: number;
  city: string;
  cityTier: CityTier;
  setting: EventSetting;
  venueCapacity?: number | null;
  notes?: string;
  language?: AppLanguage;
}

export interface RateCardEntry {
  eventType: EventType;
  cityTier: CityTier;
  venueBaseInr: number;
  cateringPerGuestInr: number;
  decorAvInr: number;
  contingencyPct: number;
}

export interface SutradharTask {
  id: string;
  title: string;
  priority: "P0" | "P1" | "P2";
  owner: string;
  deadline_offset_hrs: number;
}

export interface TimelineAnchor {
  phase: string;
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface SutradharOutput {
  tasks: SutradharTask[];
  timeline_anchors: TimelineAnchor[];
  brief_to_workhorse: string;
}

export interface ScheduleSlot {
  time: string; // HH:MM-HH:MM
  activity: string;
  owner: string;
  buffer_mins: number;
}

export interface BudgetItem {
  category: string;
  amount: number;
  is_estimate: boolean;
  note: string;
}

export interface KaryakartaOutput {
  round: number;
  schedule: ScheduleSlot[];
  budget: {
    currency: "INR";
    total: number;
    items: BudgetItem[];
  };
  checklist: {
    id: string;
    item: string;
    category: string;
    due_before_hrs: number;
    critical: boolean;
  }[];
}

export interface CodeCheckResult {
  rule: string;
  passed: boolean;
  detail: string;
}

export interface Objection {
  id: string;
  severity: "blocker" | "warning";
  target: "budget" | "schedule" | "checklist" | "input";
  issue: string;
  fix_hint: string;
}

export interface NuksdaarOutput {
  stage: "input_challenge" | "plan_review";
  approved: boolean;
  capacity_status: "checked" | "capacity not checked";
  code_checks: CodeCheckResult[];
  objections: Objection[];
}

export interface RoundDiff {
  round: number;
  budgetDeltaInr: number;
  addedSchedule: string[];
  removedSchedule: string[];
  addedChecklist: string[];
  resolvedObjections: string[];
}

export interface CouncilRoundLog {
  round: number;
  sutradhar: SutradharOutput;
  karyakarta: KaryakartaOutput;
  nuksdaar: NuksdaarOutput;
  diffFromPrev?: RoundDiff | null;
  timestamp: string;
}

export interface DisruptionCategoryStat {
  category: string;
  label: string;
  trials: number;
  failures: number;
  mitigationHint: string;
}

export interface SimulationReport {
  seed: number;
  totalTrials: 200;
  passedTrials: number;
  score: number; // 0-100
  topWeakPoints: DisruptionCategoryStat[];
  allCategories: DisruptionCategoryStat[];
}

export interface PlanRecord {
  id: string;
  slug: string;
  status: "approved" | "not_approved" | "sample";
  isSample: boolean;
  capacityStatus: "checked" | "capacity not checked";
  input: EventInput;
  inputChallenge: NuksdaarOutput;
  rounds: CouncilRoundLog[];
  finalPlan: KaryakartaOutput;
  finalReview: NuksdaarOutput;
  simulation: SimulationReport;
  createdAt: string;
}
