import { ExecutionPlan, SalesAssumptions, CommissionPlan } from "@/types/calculator";
import { formatDollar } from "@/lib/income-plan";
import { Target, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import RealityScoreModal from "./RealityScoreModal";

interface Props {
  plan: ExecutionPlan;
  assumptions?: SalesAssumptions;
  compPlan?: CommissionPlan;
}

export default function ExecutionPlanCard({ plan, assumptions, compPlan }: Props) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(!isMobile);
  const [showScore, setShowScore] = useState(false);

  const monthlyDeals = plan.dealsRequired / 12;
  const monthlyOpps = plan.oppsRequired / 12;

  const rows = [
    { label: "Required Attainment", value: `${Math.round(plan.requiredAttainment * 100)}% of quota`, highlight: false },
    { label: "Meetings / Day", value: plan.dailyMeetings.toFixed(1), highlight: false },
    { label: "Meetings / Week", value: plan.weeklyMeetings.toFixed(1), highlight: true },
    { label: "Opps / Month", value: monthlyOpps.toFixed(1), highlight: false },
    { label: "Deals / Month", value: monthlyDeals.toFixed(1), highlight: true },
    { label: "Monthly Pipeline", value: formatDollar(plan.monthlyPipeline), highlight: false },
  ];

  const annualRows = [
    { label: "Annual Deals", value: Math.ceil(plan.dealsRequired).toString() },
    { label: "Annual Opps", value: Math.ceil(plan.oppsRequired).toString() },
    { label: "Annual Meetings", value: Math.ceil(plan.meetingsRequired).toString() },
    { label: "Required Revenue", value: formatDollar(plan.requiredRevenue) },
  ];

  return (
    <>
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="glass-card p-5">
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              <h3 className="section-title">Your Execution Plan</h3>
            </div>
            <div className="flex items-center gap-3">
              {!open && (
                <span className="text-xs font-mono text-muted-foreground">
                  Required: {Math.round(plan.requiredAttainment * 100)}% of quota
                </span>
              )}
              {compPlan && assumptions && (
                <button
                  onClick={(e) => { e.stopPropagation(); setShowScore(true); }}
                  className="text-xs text-primary hover:text-primary/80 transition-colors font-medium whitespace-nowrap"
                >
                  View Reality Score →
                </button>
              )}
              <ChevronDown
                className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
              />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <p className="text-xs text-muted-foreground mb-4 mt-2">
            What it takes to earn{" "}
            <span className="text-primary font-semibold">{formatDollar(plan.incomeGoal)}</span>
          </p>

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

          <div className="mt-3 pt-3 border-t border-border/20 space-y-0">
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
        </CollapsibleContent>
      </div>
    </Collapsible>

      {compPlan && assumptions && (
        <RealityScoreModal
          open={showScore}
          onOpenChange={setShowScore}
          compPlan={compPlan}
          assumptions={assumptions}
        />
      )}
    </>
  );
}

