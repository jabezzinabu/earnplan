import { useState } from "react";
import { ExecutionPlan, SalesAssumptions } from "@/types/calculator";
import { formatDollar } from "@/lib/income-plan";
import { Target, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  plan: ExecutionPlan;
  assumptions?: SalesAssumptions;
}

export default function ExecutionPlanCard({ plan, assumptions }: Props) {
  const [showAnnual, setShowAnnual] = useState(false);

  const monthlyDeals = plan.dealsRequired / 12;
  const monthlyOpps = plan.oppsRequired / 12;
  const weeklyOpps = assumptions
    ? plan.oppsRequired / assumptions.workingWeeksPerYear
    : plan.oppsRequired / 48;

  const rows = [
    { label: "Meetings / Day", value: plan.dailyMeetings.toFixed(1), highlight: false },
    { label: "Meetings / Week", value: Math.ceil(plan.weeklyMeetings).toString(), highlight: true },
    { label: "Opps / Week", value: weeklyOpps.toFixed(1), highlight: false },
    { label: "Opps / Month", value: monthlyOpps.toFixed(1), highlight: false },
    { label: "Deals / Month", value: monthlyDeals.toFixed(1), highlight: true },
  ];

  const annualRows = [
    { label: "Annual Deals", value: Math.ceil(plan.dealsRequired).toString() },
    { label: "Annual Opps", value: Math.ceil(plan.oppsRequired).toString() },
    { label: "Annual Meetings", value: Math.ceil(plan.meetingsRequired).toString() },
    { label: "Required Attainment", value: `${Math.round(plan.requiredAttainment * 100)}%` },
    { label: "Monthly Pipeline", value: formatDollar(plan.monthlyPipeline) },
  ];

  return (
    <div className="glass-card p-5">
      {/* Income goal header */}
      <div className="flex items-center gap-2 mb-1">
        <Target className="w-4 h-4 text-primary" />
        <h3 className="section-title">Your Execution Plan</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        What it takes to earn{" "}
        <span className="text-primary font-semibold">{formatDollar(plan.incomeGoal)}</span>
      </p>

      {/* Main motivational metrics */}
      <div className="space-y-0">
        {rows.map((row) => (
          <div
            key={row.label}
            className={`flex items-center justify-between py-2 border-b border-border/20 last:border-0 ${
              row.highlight ? "bg-primary/5 -mx-2 px-2 rounded" : ""
            }`}
          >
            <span className="text-sm text-muted-foreground">{row.label}</span>
            <span className={`font-mono font-semibold ${row.highlight ? "text-primary" : "text-foreground"}`}>
              {row.value}
            </span>
          </div>
        ))}
      </div>

      {/* Collapsible annual breakdown */}
      <button
        onClick={() => setShowAnnual(!showAnnual)}
        className="flex items-center gap-1 mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        {showAnnual ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        {showAnnual ? "Hide" : "Show"} annual breakdown
      </button>

      {showAnnual && (
        <div className="mt-2 pt-2 border-t border-border/20 space-y-0">
          {annualRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between py-1.5"
            >
              <span className="text-xs text-muted-foreground">{row.label}</span>
              <span className="text-xs font-mono text-foreground">{row.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
