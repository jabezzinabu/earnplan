import { CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { scenarioDelta, projectIncome, formatDollar } from "@/lib/income-plan";
import { Sparkles, TrendingUp } from "lucide-react";

interface Props {
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
  currentWeeklyMeetings: number;
  targetEarnings: number;
}

export default function ScenarioQuickView({ compPlan, assumptions, currentWeeklyMeetings, targetEarnings }: Props) {
  const baseline = projectIncome(compPlan, assumptions, currentWeeklyMeetings);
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
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-4 h-4 text-primary" />
        <h3 className="section-title">What If…</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Small changes, big impact on your{" "}
        <span className="font-medium text-foreground">{formatDollar(targetEarnings)}</span> target
      </p>
      <div className="space-y-2">
        {scenarios.map((s) => {
          const delta = s.value - targetEarnings;
          return (
            <div
              key={s.label}
              className="flex items-center justify-between py-2 border-b border-border/20 last:border-0"
            >
              <span className="text-sm text-muted-foreground">{s.label}</span>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-mono flex items-center gap-1 ${delta >= 0 ? "text-primary" : "text-destructive"}`}>
                  <TrendingUp className="w-3 h-3" />
                  {delta >= 0 ? "+" : ""}{formatDollar(delta)}
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  → {formatDollar(s.value)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
