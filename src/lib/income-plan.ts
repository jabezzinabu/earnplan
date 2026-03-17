import {
  CommissionPlan,
  SalesAssumptions,
  ExecutionPlan,
  WeeklyPerformance,
  EarnPlanProfile,
  PaceStatus,
} from "@/types/calculator";
import { calculateCommission } from "./commission";

const PROFILE_KEY = "earnplan-profile";
const WEEKLY_KEY = "earnplan-weekly";

// ── Reverse-engineer: income goal → execution plan ──

export function solveForAttainment(
  plan: CommissionPlan,
  requiredVariable: number
): number {
  if (requiredVariable <= 0) return 0;

  if (plan.model === "simple") {
    // variableComp = quota * attainment * rate
    return requiredVariable / (plan.annualQuota * plan.simpleRate);
  }

  // Tiered: iterate through tiers to find where cumulative variable reaches target
  let cumulativeVar = 0;
  for (const tier of plan.tiers) {
    const tierMax = (tier.maxAttainment == null || !isFinite(tier.maxAttainment)) ? 10 : tier.maxAttainment;
    const tierWidth = tierMax - tier.minAttainment;
    const maxTierVar = plan.annualQuota * tierWidth * tier.rate;
    const remaining = requiredVariable - cumulativeVar;

    if (remaining <= maxTierVar) {
      // Target falls within this tier
      const attainmentInTier = remaining / (plan.annualQuota * tier.rate);
      return tier.minAttainment + attainmentInTier;
    }
    cumulativeVar += maxTierVar;
  }

  // If we exhausted all tiers (shouldn't happen with Infinity cap)
  return 2.0; // cap at 200%
}

export function reverseEngineerPlan(
  incomeGoal: number,
  compPlan: CommissionPlan,
  assumptions: SalesAssumptions
): ExecutionPlan {
  const requiredVariable = Math.max(0, incomeGoal - compPlan.baseSalary);
  const requiredAttainment = solveForAttainment(compPlan, requiredVariable);
  const requiredRevenue = compPlan.annualQuota * requiredAttainment;

  const dealsRequired = assumptions.acv > 0 ? requiredRevenue / assumptions.acv : 0;
  const oppsRequired = assumptions.winRate > 0 ? dealsRequired / assumptions.winRate : 0;
  const meetingsRequired = assumptions.meetingToOppRate > 0
    ? oppsRequired / assumptions.meetingToOppRate
    : 0;
  const weeklyMeetings = assumptions.workingWeeksPerYear > 0
    ? meetingsRequired / assumptions.workingWeeksPerYear
    : 0;
  const dailyMeetings = assumptions.workingDaysPerWeek > 0
    ? weeklyMeetings / assumptions.workingDaysPerWeek
    : 0;
  const monthlyPipeline = ((compPlan.annualQuota * requiredAttainment) / 12) * assumptions.coverageMultiple;

  // Sanity checks — deals can never exceed opps, meetings must be plausible
  if (dealsRequired > oppsRequired && oppsRequired > 0) {
    console.error('Invalid plan: deals > opps. Check win rate value:', assumptions.winRate);
    throw new Error('Calculation error: win rate appears corrupted');
  }
  if (weeklyMeetings < 0 || weeklyMeetings > 500) {
    console.error('Invalid plan: weeklyMeetings out of range:', weeklyMeetings);
    throw new Error('Calculation error: meetings out of plausible range');
  }

  return {
    incomeGoal,
    requiredAttainment,
    requiredRevenue,
    dealsRequired,
    oppsRequired,
    meetingsRequired,
    weeklyMeetings,
    dailyMeetings,
    monthlyPipeline,
  };
}

// ── Scenario projections ──

export function projectIncome(
  compPlan: CommissionPlan,
  assumptions: SalesAssumptions,
  weeklyMeetings: number
): number {
  const { workingWeeksPerYear, meetingToOppRate, winRate, acv } = assumptions;
  const totalMeetings = weeklyMeetings * workingWeeksPerYear;
  const opps = totalMeetings * meetingToOppRate;
  const deals = opps * winRate;
  const revenue = deals * acv;
  const attainment = compPlan.annualQuota > 0 ? revenue / compPlan.annualQuota : 0;
  const projection = calculateCommission(compPlan, attainment);
  return projection.totalComp;
}

export function scenarioDelta(
  compPlan: CommissionPlan,
  assumptions: SalesAssumptions,
  currentWeeklyMeetings: number,
  changes: {
    meetingsDelta?: number;
    winRateDelta?: number;
    acvDelta?: number;
  }
): number {
  const modified: SalesAssumptions = {
    ...assumptions,
    winRate: assumptions.winRate + (changes.winRateDelta || 0),
    acv: assumptions.acv + (changes.acvDelta || 0),
  };
  const meetings = currentWeeklyMeetings + (changes.meetingsDelta || 0);
  return projectIncome(compPlan, modified, meetings);
}

// ── Pace tracking ──

export function calculatePaceStatus(
  projected: number,
  goal: number
): PaceStatus {
  if (projected >= goal) return "on-pace";
  if (projected >= goal * 0.9) return "slightly-behind";
  return "off-pace";
}

export function getProjectedEarnings(
  profile: EarnPlanProfile,
  weeklyData: WeeklyPerformance[],
  plan: ExecutionPlan
): number {
  if (weeklyData.length === 0) {
    return calculateCommission(profile.compPlan, plan.requiredAttainment).totalComp;
  }

  // Average weekly meetings from logged data
  const avgMeetings = weeklyData.reduce((s, w) => s + w.meetingsHeld, 0) / weeklyData.length;
  return projectIncome(profile.compPlan, profile.assumptions, avgMeetings);
}

// ── LocalStorage persistence ──

export function saveProfile(profile: EarnPlanProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function sanitizeRates(assumptions: SalesAssumptions): SalesAssumptions {
  return {
    ...assumptions,
    winRate: assumptions.winRate > 1 ? assumptions.winRate / 100 : assumptions.winRate,
    meetingToOppRate: assumptions.meetingToOppRate > 1 ? assumptions.meetingToOppRate / 100 : assumptions.meetingToOppRate,
  };
}

export function isProfileCorrupted(profile: EarnPlanProfile): boolean {
  const { compPlan, assumptions } = profile;
  // ACV below $1,000 is almost certainly a corrupted stepper value
  if (assumptions.acv < 1000) return true;
  // Win rate above 0.95 or below 0.01 is corrupted
  if (assumptions.winRate > 0.95 || assumptions.winRate < 0.01) return true;
  // OTE must be greater than base salary
  if (compPlan.ote <= compPlan.baseSalary) return true;
  // Quota must be greater than OTE (sanity check)
  if (compPlan.annualQuota < compPlan.ote) return true;
  return false;
}

export function clearLocalProfile(): void {
  localStorage.removeItem(PROFILE_KEY);
}

export function loadProfile(): EarnPlanProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const profile: EarnPlanProfile = JSON.parse(raw);
    // Restore Infinity in tier maxAttainment (lost during JSON serialization)
    if (profile.compPlan?.tiers) {
      profile.compPlan.tiers = profile.compPlan.tiers.map((t) => ({
        ...t,
        maxAttainment: (t.maxAttainment == null || t.maxAttainment >= 999) ? Infinity : t.maxAttainment,
      }));
    }
    // Sanitize rates that may have been stored as percentages
    if (profile.assumptions) {
      profile.assumptions = sanitizeRates(profile.assumptions);
    }
    // Check for corrupted data
    if (isProfileCorrupted(profile)) {
      localStorage.removeItem(PROFILE_KEY);
      return null;
    }
    return profile;
  } catch {
    return null;
  }
}

export function saveWeeklyData(data: WeeklyPerformance[]): void {
  localStorage.setItem(WEEKLY_KEY, JSON.stringify(data));
}

export function loadWeeklyData(): WeeklyPerformance[] {
  try {
    const raw = localStorage.getItem(WEEKLY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ── Format helpers ──

export function formatDollar(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${Math.round(n)}`;
}
