import { CalculatorInputs, CalculatorOutputs, ChannelRates } from "@/types/calculator";
import { getBookingRates } from "./presets";

export function calculate(inputs: CalculatorInputs): CalculatorOutputs {
  const {
    annualQuota, acv, oppToCloseRate, meetingToOppRate,
    pipelineCoverageMultiple, salesCycleDays,
    workingDaysPerWeek, workingWeeksPerYear,
    channelMix, segment, industry, salesMotion,
    useOverrides, overrideBookingRates,
  } = inputs;

  // Booking rates
  const bookingRates: ChannelRates = useOverrides
    ? overrideBookingRates
    : getBookingRates(segment, industry, salesMotion);

  // A) Revenue
  const monthlyQuota = annualQuota / 12;
  const weeklyQuota = annualQuota / workingWeeksPerYear;

  // B) Closed Won
  const dealsPerYear = annualQuota / acv;
  const dealsPerMonth = dealsPerYear / 12;
  const dealsPerWeek = dealsPerYear / workingWeeksPerYear;

  // C) Qualified Opps
  const reqOppDollarsPerYear = annualQuota / oppToCloseRate;
  const reqOppCountPerYear = reqOppDollarsPerYear / acv;
  const reqOppCountPerMonth = reqOppCountPerYear / 12;
  const reqOppCountPerWeek = reqOppCountPerYear / workingWeeksPerYear;

  // D) Meetings
  const meetingsPerYear = reqOppCountPerYear / meetingToOppRate;
  const meetingsPerMonth = meetingsPerYear / 12;
  const meetingsPerWeek = meetingsPerYear / workingWeeksPerYear;
  const meetingsPerDay = meetingsPerWeek / workingDaysPerWeek;

  // E) Pipeline Coverage
  const monthlyPipelineDollars = monthlyQuota * pipelineCoverageMultiple;
  const pipelineOppCount = monthlyPipelineDollars / acv;
  const salesCycleWarning = salesCycleDays > 60;
  const recommendedCoverage = salesCycleWarning
    ? pipelineCoverageMultiple + 1
    : pipelineCoverageMultiple;

  // G) Outbound Activity
  const channels = (["calls", "emails", "linkedin", "dropins"] as const).reduce(
    (acc, channel) => {
      const mixPct = channelMix[channel] / 100;
      const mtgsPerWeek = meetingsPerWeek * mixPct;
      const rate = bookingRates[channel];
      const actPerWeek = rate > 0 ? mtgsPerWeek / rate : 0;
      const actPerDay = actPerWeek / workingDaysPerWeek;
      acc[channel] = {
        meetingsPerWeek: mtgsPerWeek,
        activityPerWeek: actPerWeek,
        activityPerDay: actPerDay,
      };
      return acc;
    },
    {} as CalculatorOutputs["outbound"]["channels"]
  );

  const totalPerWeek = Object.values(channels).reduce((s, c) => s + c.activityPerWeek, 0);
  const totalPerDay = Object.values(channels).reduce((s, c) => s + c.activityPerDay, 0);

  return {
    revenue: { monthly: monthlyQuota, weekly: weeklyQuota },
    closedWon: { perYear: dealsPerYear, perMonth: dealsPerMonth, perWeek: dealsPerWeek },
    qualifiedOpps: {
      dollarsPerYear: reqOppDollarsPerYear,
      countPerYear: reqOppCountPerYear,
      countPerMonth: reqOppCountPerMonth,
      countPerWeek: reqOppCountPerWeek,
    },
    meetings: {
      perYear: meetingsPerYear,
      perMonth: meetingsPerMonth,
      perWeek: meetingsPerWeek,
      perDay: meetingsPerDay,
    },
    pipeline: {
      monthlyDollars: monthlyPipelineDollars,
      oppCount: pipelineOppCount,
      salesCycleWarning,
      recommendedCoverage,
    },
    outbound: { totalPerWeek, totalPerDay, channels },
  };
}

export function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

export function formatNumber(n: number, decimals = 1): string {
  return n.toFixed(decimals);
}

export function formatPercent(n: number): string {
  return `${(n * 100).toFixed(1)}%`;
}
