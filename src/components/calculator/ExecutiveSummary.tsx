import { motion } from "framer-motion";
import { CalculatorOutputs } from "@/types/calculator";
import { formatNumber } from "@/lib/calculations";
import { TrendingUp, Target, Calendar, Zap, Rocket } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Props {
  outputs: CalculatorOutputs;
  attainment: number;
  salesCycleDays?: number;
}

const metrics = [
  {
    label: "Deals / Month",
    icon: TrendingUp,
    colorClass: "text-metric-green",
    glowClass: "glow-teal",
    getValue: (o: CalculatorOutputs) => formatNumber(o.closedWon.perMonth),
  },
  {
    label: "Opps / Month",
    icon: Target,
    colorClass: "text-metric-blue",
    glowClass: "",
    getValue: (o: CalculatorOutputs) => formatNumber(o.qualifiedOpps.countPerMonth),
  },
  {
    label: "Meetings / Week",
    icon: Calendar,
    colorClass: "text-metric-amber",
    glowClass: "glow-amber",
    getValue: (o: CalculatorOutputs) => formatNumber(o.meetings.perWeek),
  },
  {
    label: "Outbound / Day",
    icon: Zap,
    colorClass: "text-metric-purple",
    glowClass: "",
    getValue: (o: CalculatorOutputs) => formatNumber(o.outbound.totalPerDay, 0),
  },
];

export default function ExecutiveSummary({ outputs, attainment, salesCycleDays = 60 }: Props) {
  const rampMonths = Math.round(salesCycleDays / 30);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        {attainment > 1 && (
          <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/20">
            <Rocket className="w-3 h-3 mr-1" />
            Planning for {(attainment * 100).toFixed(0)}% attainment
          </Badge>
        )}
        {salesCycleDays >= 120 && (
          <Badge variant="outline" className="text-muted-foreground border-muted-foreground/30">
            <Calendar className="w-3 h-3 mr-1" />
            {rampMonths}-month cycle — expect {rampMonths}+ months to first close from cold start
          </Badge>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`glass-card p-4 ${m.glowClass}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <m.icon className={`w-4 h-4 ${m.colorClass}`} />
              <span className="metric-label">{m.label}</span>
            </div>
            <div className={`metric-value-lg ${m.colorClass}`}>
              {m.getValue(outputs)}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
