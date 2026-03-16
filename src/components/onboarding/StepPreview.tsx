import { ExecutionPlan, CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { formatDollar } from "@/lib/income-plan";
import { CheckCircle2 } from "lucide-react";
import RealityScoreCard from "./RealityScoreCard";

interface Props {
  plan: ExecutionPlan;
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
}

export default function StepPreview({ plan, compPlan, assumptions }: Props) {
  const monthlyDeals = plan.dealsRequired / 12;
  const monthlyOpps = plan.oppsRequired / 12;

  const rows = [
    { label: "Required Attainment", value: `${Math.round(plan.requiredAttainment * 100)}% of quota`, bold: false },
    { label: "Meetings / Day", value: plan.dailyMeetings.toFixed(1), bold: false },
    { label: "Meetings / Week", value: Math.ceil(plan.weeklyMeetings).toString(), bold: true },
    { label: "Opps / Month", value: monthlyOpps.toFixed(1), bold: false },
    { label: "Deals / Month", value: monthlyDeals.toFixed(1), bold: true },
    { label: "Monthly Pipeline", value: formatDollar(plan.monthlyPipeline), bold: false },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          Here's your plan
        </h2>
        <p className="text-muted-foreground text-sm">
          Your roadmap to{" "}
          <span className="text-primary font-semibold">{formatDollar(plan.incomeGoal)}</span>
        </p>
      </div>

      <div className="max-w-sm mx-auto glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs uppercase tracking-wider text-muted-foreground">Income Goal</span>
          <span className="metric-value text-primary">{formatDollar(plan.incomeGoal)}</span>
        </div>

        <div className="border-t border-border/40 mb-3" />

        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3">
          Execution Plan
        </h3>

        {rows.map((row) => (
          <div
            key={row.label}
            className={`flex items-center justify-between py-2 ${
              row.bold ? "bg-primary/5 -mx-2 px-2 rounded" : ""
            }`}
          >
            <span className="text-sm text-muted-foreground">{row.label}</span>
            <span className={`font-mono font-semibold ${row.bold ? "text-primary" : "text-foreground"}`}>
              {row.value}
            </span>
          </div>
        ))}

        <div className="border-t border-border/40 mt-2" />
      </div>

      <RealityScoreCard compPlan={compPlan} assumptions={assumptions} />
    </div>
  );
}
