import { motion } from "framer-motion";
import { CalculatorOutputs, CommissionPlan } from "@/types/calculator";
import { formatNumber, formatCurrency } from "@/lib/calculations";
import { calculateCommission } from "@/lib/commission";
import { TrendingUp, Target, Calendar, Zap, Rocket, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Props {
  outputs: CalculatorOutputs;
  attainment: number;
  salesCycleDays?: number;
  compPlan?: CommissionPlan | null;
}

export default function ExecutiveSummary({ outputs, attainment, salesCycleDays = 60, compPlan }: Props) {
  const rampMonths = Math.round(salesCycleDays / 30);

  // Calculate income projection if comp plan is available
  const projection = compPlan ? calculateCommission(compPlan, attainment) : null;

  const metrics = [
    ...(projection
      ? [
          {
            label: "Projected Earnings",
            icon: DollarSign,
            colorClass: "text-primary",
            glowClass: "glow-teal",
            value: formatCurrency(projection.totalComp),
          },
        ]
      : []),
    {
      label: "Deals / Month",
      icon: TrendingUp,
      colorClass: "text-metric-green",
      glowClass: "",
      value: formatNumber(outputs.closedWon.perMonth),
    },
    {
      label: "Opps / Month",
      icon: Target,
      colorClass: "text-metric-blue",
      glowClass: "",
      value: formatNumber(outputs.qualifiedOpps.countPerMonth),
    },
    {
      label: "Meetings / Week",
      icon: Calendar,
      colorClass: "text-metric-amber",
      glowClass: "glow-amber",
      value: formatNumber(outputs.meetings.perWeek),
    },
    {
      label: "Outbound / Day",
      icon: Zap,
      colorClass: "text-metric-purple",
      glowClass: "",
      value: formatNumber(outputs.outbound.totalPerDay, 0),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        {attainment > 1 && (
          <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/20">
            <Rocket className="w-3 h-3 mr-1" />
            Planning for {(attainment * 100).toFixed(0)}% attainment
          </Badge>
        )}
        {projection && (
          <Badge variant="outline" className="text-muted-foreground border-muted-foreground/30">
            <DollarSign className="w-3 h-3 mr-1" />
            Base: {formatCurrency(compPlan!.baseSalary)} · Variable: {formatCurrency(projection.variableComp)}
          </Badge>
        )}
        {salesCycleDays >= 120 && (
          <Badge variant="outline" className="text-muted-foreground border-muted-foreground/30">
            <Calendar className="w-3 h-3 mr-1" />
            {rampMonths}-month cycle — expect {rampMonths}+ months to first close from cold start
          </Badge>
        )}
      </div>
      <div className={`grid grid-cols-2 ${projection ? "lg:grid-cols-5" : "lg:grid-cols-4"} gap-3`}>
        {metrics.map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`glass-card p-4 ${m.glowClass} ${i === 0 && projection ? "col-span-2 lg:col-span-1" : ""}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <m.icon className={`w-4 h-4 ${m.colorClass}`} />
              <span className="metric-label">{m.label}</span>
            </div>
            <div className={`metric-value-lg ${m.colorClass}`}>
              {m.value}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
