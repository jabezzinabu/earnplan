import { CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { scenarioDelta, formatDollar } from "@/lib/income-plan";
import { Sparkles } from "lucide-react";

interface Props {
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
  currentWeeklyMeetings: number;
}

export default function ScenarioQuickView({ compPlan, assumptions, currentWeeklyMeetings }: Props) {
  const scenarios = [
    {
      label: "+1 meeting/week",
      value: scenarioDelta(compPlan, assumptions, currentWeeklyMeetings, { meetingsDelta: 1 }),
    },
    {
      label: "+5% win rate",
      value: scenarioDelta(compPlan, assumptions, currentWeeklyMeetings, { winRateDelta: 0.05 }),
    },
    {
      label: "+$5K ACV",
      value: scenarioDelta(compPlan, assumptions, currentWeeklyMeetings, { acvDelta: 5000 }),
    },
  ];

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-primary" />
        <h3 className="section-title">Scenario Quick View</h3>
      </div>
      <div className="space-y-2">
        {scenarios.map((s) => (
          <div
            key={s.label}
            className="flex items-center justify-between py-2 border-b border-border/20 last:border-0"
          >
            <span className="text-sm text-muted-foreground">{s.label}</span>
            <span className="text-sm font-semibold text-primary font-mono">
              → {formatDollar(s.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
