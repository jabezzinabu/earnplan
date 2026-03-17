import { CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { solveForAttainment, reverseEngineerPlan } from "./income-plan";
import { SEGMENT_DEFAULTS } from "./presets";

export interface RealitySubScore {
  label: string;
  score: number;
  max: number;
  contextLabel: string;
  contextIcon: "check" | "info" | "warn" | "cross";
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
  summaryParagraph: string;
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
  const pct = Math.round(requiredAttainment * 100);

  let score: number;
  let contextLabel: string;
  let contextIcon: RealitySubScore["contextIcon"];

  if (requiredAttainment <= 1.0) {
    score = 33;
    contextLabel = "OTE achievable at 100% of quota";
    contextIcon = "check";
  } else if (requiredAttainment <= 1.15) {
    score = 28;
    contextLabel = `OTE requires ${pct}% attainment — slightly above quota`;
    contextIcon = "info";
  } else if (requiredAttainment <= 1.30) {
    score = 20;
    contextLabel = `OTE requires ${pct}% attainment — above average difficulty`;
    contextIcon = "warn";
  } else if (requiredAttainment <= 1.50) {
    score = 12;
    contextLabel = `OTE requires ${pct}% attainment — high difficulty`;
    contextIcon = "warn";
  } else {
    score = 5;
    contextLabel = `OTE requires ${pct}% attainment — very aggressive`;
    contextIcon = "cross";
  }

  return { label: "Quota Difficulty", score, max: 33, contextLabel, contextIcon };
}

function scoreActivityFeasibility(
  compPlan: CommissionPlan,
  assumptions: SalesAssumptions
): RealitySubScore {
  const plan = reverseEngineerPlan(compPlan.ote, compPlan, assumptions);
  const weeklyMeetings = plan.weeklyMeetings;
  const mtgStr = weeklyMeetings.toFixed(1);

  let score: number;
  let contextLabel: string;
  let contextIcon: RealitySubScore["contextIcon"];

  if (weeklyMeetings <= 3) {
    score = 33;
    contextLabel = `${mtgStr} meetings/week — very manageable`;
    contextIcon = "check";
  } else if (weeklyMeetings <= 5) {
    score = 28;
    contextLabel = `${mtgStr} meetings/week — reasonable pace`;
    contextIcon = "check";
  } else if (weeklyMeetings <= 8) {
    score = 20;
    contextLabel = `${mtgStr} meetings/week — above average`;
    contextIcon = "warn";
  } else if (weeklyMeetings <= 12) {
    score = 10;
    contextLabel = `${mtgStr} meetings/week — demanding pace`;
    contextIcon = "warn";
  } else {
    score = 4;
    contextLabel = `${mtgStr} meetings/week — very aggressive`;
    contextIcon = "cross";
  }

  return { label: "Activity Feasibility", score, max: 33, contextLabel, contextIcon };
}

function scoreWinRateRealism(assumptions: SalesAssumptions): RealitySubScore {
  const segDefaults = SEGMENT_DEFAULTS[assumptions.segment] || SEGMENT_DEFAULTS["Mid-Market"];
  const benchmarkWinRate = segDefaults.oppToCloseRate;
  const ratio = benchmarkWinRate > 0 ? assumptions.winRate / benchmarkWinRate : 1;
  const repPct = Math.round(assumptions.winRate * 100);
  const benchPct = Math.round(benchmarkWinRate * 100);
  const seg = assumptions.segment;

  let score: number;
  let contextLabel: string;
  let contextIcon: RealitySubScore["contextIcon"];

  if (ratio >= 1.0) {
    score = 34;
    contextLabel = `${repPct}% — at or above ${seg} benchmark (${benchPct}%)`;
    contextIcon = "check";
  } else if (ratio >= 0.8) {
    score = 28;
    contextLabel = `${repPct}% — close to ${seg} benchmark (${benchPct}%)`;
    contextIcon = "info";
  } else if (ratio >= 0.6) {
    score = 18;
    contextLabel = `${repPct}% — below ${seg} benchmark (${benchPct}%)`;
    contextIcon = "warn";
  } else {
    score = 2;
    contextLabel = `${repPct}% — significantly below benchmark (${benchPct}%)`;
    contextIcon = "cross";
  }

  return { label: "Win Rate Realism", score, max: 34, contextLabel, contextIcon };
}

function generateSummaryParagraph(
  compPlan: CommissionPlan,
  assumptions: SalesAssumptions
): string {
  const requiredVariable = Math.max(0, compPlan.ote - compPlan.baseSalary);
  const requiredAttainment = solveForAttainment(compPlan, requiredVariable);
  const plan = reverseEngineerPlan(compPlan.ote, compPlan, assumptions);
  const weeklyMeetings = plan.weeklyMeetings;

  const segDefaults = SEGMENT_DEFAULTS[assumptions.segment] || SEGMENT_DEFAULTS["Mid-Market"];
  const benchmarkWinRate = segDefaults.oppToCloseRate;
  const ratio = benchmarkWinRate > 0 ? assumptions.winRate / benchmarkWinRate : 1;
  const seg = assumptions.segment;

  const quotaLine = requiredAttainment <= 1.0
    ? "Your OTE is achievable at 100% of quota — stronger than most plans in this segment."
    : `Hitting OTE requires ${Math.round(requiredAttainment * 100)}% attainment, which is above quota.`;

  const activityLine = weeklyMeetings <= 5
    ? `The activity load is reasonable at ${weeklyMeetings.toFixed(1)} meetings/week to hit OTE.`
    : `The main challenge is activity: hitting OTE requires ${weeklyMeetings.toFixed(1)} meetings/week, which is ${weeklyMeetings <= 8 ? "above average" : "demanding"}.`;

  const winRateLine = ratio >= 0.9
    ? `Your ${Math.round(assumptions.winRate * 100)}% win rate aligns well with the ${seg} benchmark of ${Math.round(benchmarkWinRate * 100)}%.`
    : `Your ${Math.round(assumptions.winRate * 100)}% win rate is below the ${seg} benchmark of ${Math.round(benchmarkWinRate * 100)}% — this may make your plan harder to execute than the score suggests.`;

  return `${quotaLine} ${activityLine} ${winRateLine}`;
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
    summaryParagraph: generateSummaryParagraph(compPlan, assumptions),
  };
}
