import { ExecutionPlan } from "@/types/calculator";
import { formatDollar } from "@/lib/income-plan";

interface Props {
  plan: ExecutionPlan;
}

export default function ExecutionPlanCard({ plan }: Props) {
  const rows = [
    { label: "Deals Required", value: Math.ceil(plan.dealsRequired) },
    { label: "Opps Needed", value: Math.ceil(plan.oppsRequired) },
    { label: "Meetings Needed", value: Math.ceil(plan.meetingsRequired) },
    { label: "Weekly Meetings", value: Math.ceil(plan.weeklyMeetings) },
    { label: "Meetings / Day", value: plan.dailyMeetings.toFixed(1) },
  ];

  return (
    <div className="glass-card p-5">
      <h3 className="section-title mb-4">Execution Plan</h3>
      <div className="space-y-0">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between py-2 border-b border-border/20 last:border-0">
            <span className="text-sm text-muted-foreground">{row.label}</span>
            <span className="font-mono font-semibold text-foreground">{row.value}</span>
          </div>
        ))}
      </div>
      <p className="formula-text mt-3">
        Monthly pipeline needed: {formatDollar(plan.monthlyPipeline)}
      </p>
    </div>
  );
}
