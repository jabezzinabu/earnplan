import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { CommissionPlan } from "@/types/calculator";
import { projectEarningsCurve, comparePlans } from "@/lib/commission";

interface Props {
  plan: CommissionPlan;
  showComparison: boolean;
  currentAttainment: number;
}

const fmtK = (v: number) => `$${Math.round(v / 1000)}k`;
const fmtPct = (v: number) => `${Math.round(v * 100)}%`;

export default function EarningsCurveChart({ plan, showComparison, currentAttainment }: Props) {
  const data = useMemo(() => {
    if (showComparison) {
      const simplePlan: CommissionPlan = { ...plan, model: "simple" };
      const tieredPlan: CommissionPlan = { ...plan, model: "tiered" };
      return comparePlans(simplePlan, tieredPlan, 41).map((d) => ({
        attainment: d.attainment,
        simple: d.totalA,
        tiered: d.totalB,
      }));
    }
    return projectEarningsCurve(plan, 41).map((d) => ({
      attainment: d.attainment,
      total: d.totalComp,
    }));
  }, [plan, showComparison]);

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradTeal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(175, 70%, 42%)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="hsl(175, 70%, 42%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradAmber" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(38, 90%, 55%)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="hsl(38, 90%, 55%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 15%, 18%)" />
          <XAxis
            dataKey="attainment"
            tickFormatter={fmtPct}
            stroke="hsl(215, 12%, 50%)"
            fontSize={10}
            tickLine={false}
          />
          <YAxis
            tickFormatter={fmtK}
            stroke="hsl(215, 12%, 50%)"
            fontSize={10}
            tickLine={false}
            width={50}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(222, 20%, 10%)",
              border: "1px solid hsl(222, 15%, 22%)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            formatter={(value: number, name: string) => [
              `$${Math.round(value).toLocaleString()}`,
              name === "total" ? "Total Comp" : name === "simple" ? "Simple %" : "Tiered",
            ]}
            labelFormatter={(v) => `${Math.round(Number(v) * 100)}% attainment`}
          />
          <ReferenceLine
            x={currentAttainment}
            stroke="hsl(175, 70%, 42%)"
            strokeDasharray="4 4"
            strokeWidth={1.5}
          />
          <ReferenceLine
            x={1}
            stroke="hsl(215, 12%, 50%)"
            strokeDasharray="2 2"
            label={{ value: "100%", position: "top", fill: "hsl(215, 12%, 50%)", fontSize: 10 }}
          />
          {showComparison ? (
            <>
              <Area
                type="monotone"
                dataKey="simple"
                stroke="hsl(38, 90%, 55%)"
                fill="url(#gradAmber)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="tiered"
                stroke="hsl(175, 70%, 42%)"
                fill="url(#gradTeal)"
                strokeWidth={2}
              />
            </>
          ) : (
            <Area
              type="monotone"
              dataKey="total"
              stroke="hsl(175, 70%, 42%)"
              fill="url(#gradTeal)"
              strokeWidth={2}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
