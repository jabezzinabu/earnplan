export type Segment = "SMB" | "Mid-Market" | "Enterprise";
export type Industry = "HR/HCM" | "AI/DevTools" | "MarTech" | "FinTech" | "Other";
export type SalesMotion = "Mostly outbound" | "Mixed inbound/outbound" | "Mostly inbound";

export interface ChannelRates {
  calls: number;
  emails: number;
  linkedin: number;
  dropins: number;
}

export interface CalculatorInputs {
  annualQuota: number;
  acv: number;
  quotaAttainment: number;
  oppToCloseRate: number;
  meetingToOppRate: number;
  pipelineCoverageMultiple: number;
  salesCycleDays: number;
  workingDaysPerWeek: number;
  workingWeeksPerYear: number;
  channelMix: ChannelRates;
  segment: Segment;
  industry: Industry;
  salesMotion: SalesMotion;
  useOverrides: boolean;
  overrideBookingRates: ChannelRates;
}

export interface ChannelActivity {
  meetingsPerWeek: number;
  activityPerWeek: number;
  activityPerDay: number;
}

export interface CalculatorOutputs {
  revenue: { monthly: number; weekly: number };
  closedWon: { perYear: number; perMonth: number; perWeek: number };
  qualifiedOpps: {
    dollarsPerYear: number;
    countPerYear: number;
    countPerMonth: number;
    countPerWeek: number;
  };
  meetings: { perYear: number; perMonth: number; perWeek: number; perDay: number };
  pipeline: {
    monthlyDollars: number;
    oppCount: number;
    salesCycleWarning: boolean;
    recommendedCoverage: number;
  };
  outbound: {
    totalPerWeek: number;
    totalPerDay: number;
    channels: {
      calls: ChannelActivity;
      emails: ChannelActivity;
      linkedin: ChannelActivity;
      dropins: ChannelActivity;
    };
  };
}

export interface Preset {
  id: string;
  segment: Segment;
  industry: Industry;
  salesMotion: SalesMotion;
  bookingRates: ChannelRates;
  notes: string;
}

export interface Scenario {
  id: string;
  name: string;
  createdAt: string;
  inputs: CalculatorInputs;
}

export interface CommissionTier {
  minAttainment: number;
  maxAttainment: number;
  rate: number;
}

export interface CommissionPlan {
  baseSalary: number;
  ote: number;
  model: "simple" | "tiered";
  simpleRate: number;
  tiers: CommissionTier[];
  annualQuota: number;
}

export interface CommissionProjection {
  attainment: number;
  revenue: number;
  variableComp: number;
  totalComp: number;
  effectiveRate: number;
}

// ── EarnPlan types ──

export interface SalesAssumptions {
  acv: number;
  winRate: number;
  meetingToOppRate: number;
  coverageMultiple: number;
  salesCycleDays: number;
  segment: Segment;
  industry: Industry;
  salesMotion: SalesMotion;
  workingWeeksPerYear: number;
  workingDaysPerWeek: number;
}

export interface ExecutionPlan {
  incomeGoal: number;
  requiredAttainment: number;
  requiredRevenue: number;
  dealsRequired: number;
  oppsRequired: number;
  meetingsRequired: number;
  weeklyMeetings: number;
  dailyMeetings: number;
  monthlyPipeline: number;
}

export interface WeeklyPerformance {
  weekStart: string;
  meetingsHeld: number;
  oppsCreated: number;
  revenueClosed: number;
}

export interface EarnPlanProfile {
  incomeGoal: number;
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
}

export type PaceStatus = "on-pace" | "slightly-behind" | "off-pace";
