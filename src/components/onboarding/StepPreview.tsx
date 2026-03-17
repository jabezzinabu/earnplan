import { useMemo } from "react";
import { ExecutionPlan, CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { formatDollar } from "@/lib/income-plan";
import { calculateCommission } from "@/lib/commission";
import { CheckCircle2, Briefcase } from "lucide-react";
import RealityScoreCard from "./RealityScoreCard";
import type { OnboardingMode } from "./StepCompPlan";

const ATTAINMENT_LEVELS = [0.8, 1.0, 1.25, 1.5];

interface Props {
  plan: ExecutionPlan;
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
  mode: OnboardingMode;
}

export default function StepPreview({ plan, compPlan, assumptions, mode }: Props) {
  const monthlyDeals = plan.dealsRequired / 12;
  const monthlyOpps = plan.oppsRequired / 12;

  // Compute income at each attainment level for offer mode
  const incomeScenarios = useMemo(() => {
    return ATTAINMENT_LEVELS.map((att) => ({
      attainment: att,
      income: calculateCommission(compPlan, att).totalComp,
    }));
  }, [compPlan]);

  if (mode === "evaluating") {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            Offer Reality Check
          </h2>
          <p className="text-muted-foreground text-sm">
            Let's see what this offer is really worth.
          </p>
        </div>

        {/* Income at each attainment level */}
        <div className="max-w-sm mx-auto glass-card p-6">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3 font-semibold">
            What This Offer Is Worth
          </h3>
          <div className="space-y-0">
            {incomeScenarios.map((s) => {
              const isOte = s.attainment === 1.0;
              return (
                <div
                  key={s.attainment}
                  className={`flex items-center justify-between py-2.5 ${
                    isOte ? "bg-primary/5 -mx-2 px-2 rounded" : ""
                  }`}
                >
                  <span className="text-sm text-muted-foreground">
                    At {Math.round(s.attainment * 100)}% quota
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`font-mono font-semibold ${isOte ? "text-primary" : "text-foreground"}`}>
                      {formatDollar(s.income)}
                    </span>
                    {isOte && (
                      <span className="text-[10px] text-primary font-medium">←OTE</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-border/40 my-3" />

          <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3 font-semibold">
            What You'll Need To Do To Hit OTE
          </h3>
          <div className="space-y-0">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">Weekly Meetings</span>
              <span className="font-mono font-semibold text-foreground">
                {plan.weeklyMeetings.toFixed(1)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">Win Rate Required</span>
              <span className="font-mono font-semibold text-foreground">
                {Math.round(assumptions.winRate * 100)}%
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">Deals per Month</span>
              <span className="font-mono font-semibold text-foreground">
                {monthlyDeals.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        <RealityScoreCard compPlan={compPlan} assumptions={assumptions} />
      </div>
    );
  }

  // Default: planning mode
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
