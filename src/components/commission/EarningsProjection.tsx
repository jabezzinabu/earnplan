import { useMemo } from "react";
import { CommissionPlan } from "@/types/calculator";
import { calculateCommission } from "@/lib/commission";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import EarningsCurveChart from "./EarningsCurveChart";

interface Props {
  plan: CommissionPlan;
  attainment: number;
  showComparison: boolean;
  onToggleComparison: (v: boolean) => void;
}

const fmt$ = (v: number) =>
  "$" + Math.round(v).toLocaleString("en-US");

const COMPARISON_POINTS = [0.75, 1.0, 1.25, 1.5, 1.75];

export default function EarningsProjection({ plan, attainment, showComparison, onToggleComparison }: Props) {
  const projection = useMemo(() => calculateCommission(plan, attainment), [plan, attainment]);
  const comparisonRows = useMemo(
    () => COMPARISON_POINTS.map((att) => ({
      attainment: att,
      simple: calculateCommission({ ...plan, model: "simple" }, att),
      tiered: calculateCommission({ ...plan, model: "tiered" }, att),
    })),
    [plan]
  );

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Total Comp", value: fmt$(projection.totalComp), accent: "primary" },
          { label: "Variable Earnings", value: fmt$(projection.variableComp), accent: "primary" },
          { label: "Effective Rate", value: `${(projection.effectiveRate * 100).toFixed(1)}%`, accent: "muted" },
          { label: "W2 Earnings", value: fmt$(projection.totalComp), accent: "muted" },
        ].map((card) => (
          <div key={card.label} className="glass-card p-3">
            <p className="metric-label">{card.label}</p>
            <p className={`metric-value text-lg ${card.accent === "primary" ? "text-primary" : "text-foreground"}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="section-title">Earnings Curve</h3>
          <div className="flex items-center gap-2">
            <Label className="text-[10px] text-muted-foreground">Compare Models</Label>
            <Switch checked={showComparison} onCheckedChange={onToggleComparison} />
          </div>
        </div>
        {showComparison && (
          <div className="flex gap-4 mb-2 text-[10px]">
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: "hsl(38, 90%, 55%)" }} />
              <span className="text-muted-foreground">Simple %</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: "hsl(175, 70%, 42%)" }} />
              <span className="text-muted-foreground">Tiered</span>
            </span>
          </div>
        )}
        <EarningsCurveChart
          plan={plan}
          showComparison={showComparison}
          currentAttainment={attainment}
        />
      </div>

      {/* Comparison Table */}
      <div className="glass-card p-4">
        <h3 className="section-title mb-3">Attainment Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left py-2 font-medium text-muted-foreground">Attainment</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Simple %</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Tiered</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Difference</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => {
                const diff = row.tiered.totalComp - row.simple.totalComp;
                return (
                  <tr key={row.attainment} className="border-b border-border/30">
                    <td className="py-2 font-medium">{Math.round(row.attainment * 100)}%</td>
                    <td className="py-2 text-right font-mono">{fmt$(row.simple.totalComp)}</td>
                    <td className="py-2 text-right font-mono">{fmt$(row.tiered.totalComp)}</td>
                    <td className={`py-2 text-right font-mono ${diff > 0 ? "text-primary" : diff < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                      {diff > 0 ? "+" : ""}{fmt$(diff)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="formula-text mt-2">
          Simple: revenue × rate | Tiered: Σ(revenue_in_tier × tier_rate)
        </p>
      </div>
    </div>
  );
}
