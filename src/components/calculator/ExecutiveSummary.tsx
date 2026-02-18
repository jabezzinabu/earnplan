import { motion } from "framer-motion";
import { CalculatorOutputs } from "@/types/calculator";
import { formatCurrency, formatNumber } from "@/lib/calculations";
import { TrendingUp, Target, Calendar, Zap } from "lucide-react";

interface Props {
  outputs: CalculatorOutputs;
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

export default function ExecutiveSummary({ outputs }: Props) {
  return (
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
  );
}
