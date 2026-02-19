import { CommissionPlan, CommissionProjection } from "@/types/calculator";

export const DEFAULT_PLAN: CommissionPlan = {
  baseSalary: 75_000,
  ote: 150_000,
  model: "tiered",
  simpleRate: 0.1,
  tiers: [
    { minAttainment: 0, maxAttainment: 1.0, rate: 0.08 },
    { minAttainment: 1.0, maxAttainment: 1.25, rate: 0.12 },
    { minAttainment: 1.25, maxAttainment: Infinity, rate: 0.16 },
  ],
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
      const effectiveMax = Math.min(attainment, tier.maxAttainment);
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
