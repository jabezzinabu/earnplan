import { CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { solveForAttainment, reverseEngineerPlan } from "./income-plan";
import { SEGMENT_DEFAULTS } from "./presets";

export interface RealitySubScore {
  label: string;
  score: number;
  max: number;
}

export interface RealityScoreResult {
  total: number;
  label: string;
  subScores: {
    quotaDifficulty: RealitySubScore;
    activityFeasibility: RealitySubScore;
    winRateRealism: RealitySubScore;
  };
  summaryBullets: string[];
}

function getScoreLabel(score: number): string {
  if (score >= 85) return "Strong Plan";
  if (score >= 70) return "Solid Plan";
  if (score >= 55) return "Challenging";
  if (score >= 40) return "Very Challenging";
  return "Unrealistic";
}

function scoreQuotaDifficulty(compPlan: CommissionPlan): RealitySubScore {
  const requiredVariable = Math.max(0, compPlan.ote - compPlan.baseSalary);
  const requiredAttainment = solveForAttainment(compPlan, requiredVariable);

  let score: number;
  if (requiredAttainment <= 1.0) score = 33;
  else if (requiredAttainment <= 1.15) score = 28;
  else if (requiredAttainment <= 1.30) score = 20;
  else if (requiredAttainment <= 1.50) score = 12;
  else score = 5;

  return { label: "Quota Difficulty", score, max: 33 };
}

function scoreActivityFeasibility(
  compPlan: CommissionPlan,
  assumptions: SalesAssumptions
): RealitySubScore {
  const plan = reverseEngineerPlan(compPlan.ote, compPlan, assumptions);
  const weeklyMeetings = plan.weeklyMeetings;

  let score: number;
  if (weeklyMeetings <= 3) score = 33;
  else if (weeklyMeetings <= 5) score = 28;
  else if (weeklyMeetings <= 8) score = 20;
  else if (weeklyMeetings <= 12) score = 10;
  else score = 4;

  return { label: "Activity Feasibility", score, max: 33 };
}

function scoreWinRateRealism(assumptions: SalesAssumptions): RealitySubScore {
  const segDefaults = SEGMENT_DEFAULTS[assumptions.segment] || SEGMENT_DEFAULTS["Mid-Market"];
  const benchmarkWinRate = segDefaults.oppToCloseRate;
  const ratio = benchmarkWinRate > 0 ? assumptions.winRate / benchmarkWinRate : 1;

  let score: number;
  if (ratio >= 1.0) score = 34;
  else if (ratio >= 0.8) score = 28;
  else if (ratio >= 0.6) score = 18;
  else if (ratio >= 0.4) score = 8;
  else score = 2;

  return { label: "Win Rate Realism", score, max: 34 };
}

function generateSummaryBullets(
  compPlan: CommissionPlan,
  assumptions: SalesAssumptions,
  subScores: RealityScoreResult["subScores"]
): string[] {
  const bullets: string[] = [];
  const requiredVariable = Math.max(0, compPlan.ote - compPlan.baseSalary);
  const requiredAttainment = solveForAttainment(compPlan, requiredVariable);

  if (subScores.quotaDifficulty.score <= 20) {
    bullets.push(
      `Your OTE requires ${Math.round(requiredAttainment * 100)}% of quota — that's above the typical 100% threshold.`
    );
  }

  const segDefaults = SEGMENT_DEFAULTS[assumptions.segment] || SEGMENT_DEFAULTS["Mid-Market"];
  const benchmarkWinRate = segDefaults.oppToCloseRate;

  if (subScores.winRateRealism.score <= 18) {
    bullets.push(
      `Your win rate (${Math.round(assumptions.winRate * 100)}%) is below the ${assumptions.segment} benchmark of ${Math.round(benchmarkWinRate * 100)}%.`
    );
  }

  const plan = reverseEngineerPlan(compPlan.ote, compPlan, assumptions);
  if (subScores.activityFeasibility.score <= 20) {
    bullets.push(
      `Hitting OTE requires ${plan.weeklyMeetings.toFixed(1)} meetings per week — a demanding pace.`
    );
  }

  if (bullets.length === 0) {
    bullets.push("Your plan metrics are within achievable ranges. Consistent execution will get you there.");
  }

  return bullets;
}

export function calculateRealityScore(
  compPlan: CommissionPlan,
  assumptions: SalesAssumptions
): RealityScoreResult {
  const quotaDifficulty = scoreQuotaDifficulty(compPlan);
  const activityFeasibility = scoreActivityFeasibility(compPlan, assumptions);
  const winRateRealism = scoreWinRateRealism(assumptions);

  const total = quotaDifficulty.score + activityFeasibility.score + winRateRealism.score;
  const subScores = { quotaDifficulty, activityFeasibility, winRateRealism };

  return {
    total,
    label: getScoreLabel(total),
    subScores,
    summaryBullets: generateSummaryBullets(compPlan, assumptions, subScores),
  };
}
