import { CommissionPlan, CommissionProjection } from "@/types/calculator";

export function deriveCommissionRates(baseSalary: number, ote: number, annualQuota: number) {
  const variable = Math.max(0, ote - baseSalary);
  const baseRate = annualQuota > 0 ? variable / annualQuota : 0;
  return {
    simpleRate: baseRate,
    tiers: [
      { minAttainment: 0, maxAttainment: 1.0, rate: baseRate },
      { minAttainment: 1.0, maxAttainment: 1.25, rate: baseRate * 1.5 },
      { minAttainment: 1.25, maxAttainment: Infinity, rate: baseRate * 2 },
    ],
  };
}

const defaultRates = deriveCommissionRates(75_000, 150_000, 1_000_000);

export const DEFAULT_PLAN: CommissionPlan = {
  baseSalary: 75_000,
  ote: 150_000,
  model: "tiered",
  simpleRate: defaultRates.simpleRate,
  tiers: defaultRates.tiers,
  annualQuota: 1_000_000,
};

export function calculateCommission(
  plan: CommissionPlan,
  attainment: number
): CommissionProjection {
  const revenue = plan.annualQuota * attainment;
  let variableComp: number;

  if (plan.model === "simple") {
    variableComp = revenue * plan.simpleRate;
  } else {
    variableComp = 0;
    for (const tier of plan.tiers) {
      if (attainment <= tier.minAttainment) break;
      const tierMax = (tier.maxAttainment == null || !isFinite(tier.maxAttainment)) ? Infinity : tier.maxAttainment;
      const effectiveMax = Math.min(attainment, tierMax);
      const revenueInTier = plan.annualQuota * (effectiveMax - tier.minAttainment);
      variableComp += revenueInTier * tier.rate;
    }
  }

  const totalComp = plan.baseSalary + variableComp;
  const effectiveRate = revenue > 0 ? variableComp / revenue : 0;

  return { attainment, revenue, variableComp, totalComp, effectiveRate };
}

export function projectEarningsCurve(
  plan: CommissionPlan,
  steps = 31
): CommissionProjection[] {
  const results: CommissionProjection[] = [];
  for (let i = 0; i < steps; i++) {
    const att = (i / (steps - 1)) * 2; // 0% to 200%
    results.push(calculateCommission(plan, att));
  }
  return results;
}

export function comparePlans(
  planA: CommissionPlan,
  planB: CommissionPlan,
  steps = 31
): { attainment: number; totalA: number; totalB: number; varA: number; varB: number }[] {
  const results = [];
  for (let i = 0; i < steps; i++) {
    const att = (i / (steps - 1)) * 2;
    const a = calculateCommission(planA, att);
    const b = calculateCommission(planB, att);
    results.push({
      attainment: att,
      totalA: a.totalComp,
      totalB: b.totalComp,
      varA: a.variableComp,
      varB: b.variableComp,
    });
  }
  return results;
}
