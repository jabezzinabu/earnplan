import { ExecutionPlan, WeeklyPerformance, EarnPlanProfile } from "@/types/calculator";
import { formatDollar } from "./income-plan";

function downloadCSV(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportPlanCSV(profile: EarnPlanProfile, plan: ExecutionPlan) {
  const rows = [
    ["EarnPlan - Execution Plan Export"],
    [`Generated`, new Date().toLocaleDateString()],
    [],
    ["Metric", "Value"],
    ["Income Goal", formatDollar(plan.incomeGoal)],
    ["Base Salary", formatDollar(profile.compPlan.baseSalary)],
    ["OTE", formatDollar(profile.compPlan.ote)],
    ["Annual Quota", formatDollar(profile.compPlan.annualQuota)],
    ["Required Attainment", `${(plan.requiredAttainment * 100).toFixed(1)}%`],
    ["Required Revenue", formatDollar(plan.requiredRevenue)],
    [],
    ["Activity Targets", "Value"],
    ["Deals Required (Annual)", Math.ceil(plan.dealsRequired).toString()],
    ["Opportunities Required (Annual)", Math.ceil(plan.oppsRequired).toString()],
    ["Meetings Required (Annual)", Math.ceil(plan.meetingsRequired).toString()],
    ["Weekly Meetings", Math.ceil(plan.weeklyMeetings).toString()],
    ["Daily Meetings", plan.dailyMeetings.toFixed(1)],
    ["Monthly Pipeline Target", formatDollar(plan.monthlyPipeline)],
    [],
    ["Assumptions", "Value"],
    ["ACV", formatDollar(profile.assumptions.acv)],
    ["Win Rate", `${(profile.assumptions.winRate * 100).toFixed(0)}%`],
    ["Meeting → Opp Rate", `${(profile.assumptions.meetingToOppRate * 100).toFixed(0)}%`],
    ["Sales Cycle (days)", profile.assumptions.salesCycleDays.toString()],
    ["Segment", profile.assumptions.segment],
    ["Industry", profile.assumptions.industry],
  ];

  const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
  downloadCSV(`earnplan-execution-plan-${Date.now()}.csv`, csv);
}

export function exportWeeklyCSV(weeklyData: WeeklyPerformance[]) {
  const header = ["Week Start", "Meetings Held", "Opps Created", "Revenue Closed"];
  const rows = weeklyData.map((w) => [
    w.weekStart,
    w.meetingsHeld.toString(),
    w.oppsCreated.toString(),
    formatDollar(w.revenueClosed),
  ]);

  const csv = [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
  downloadCSV(`earnplan-weekly-log-${Date.now()}.csv`, csv);
}
