import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { loadSharedPlan } from "@/lib/supabase-data";
import { formatDollar } from "@/lib/income-plan";
import { EarnPlanProfile, ExecutionPlan } from "@/types/calculator";
import { TrendingUp, Target } from "lucide-react";
import { SharedPlanSkeleton } from "@/components/ui/skeleton-cards";

export default function SharedPlan() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<{
    profile: EarnPlanProfile;
    executionPlan: ExecutionPlan;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!token) return;
    loadSharedPlan(token).then((result) => {
      if (result) {
        setData(result);
      } else {
        setNotFound(true);
      }
      setLoading(false);
    });
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border/30 bg-background/80 backdrop-blur-lg">
          <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <span className="font-bold text-foreground tracking-tight">EarnPlan</span>
          </div>
        </header>
        <main className="max-w-lg mx-auto px-4 py-12">
          <SharedPlanSkeleton />
        </main>
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-2">
          <p className="text-foreground font-semibold">Plan not found</p>
          <p className="text-sm text-muted-foreground">
            This link may have expired or been removed.
          </p>
        </div>
      </div>
    );
  }

  const { profile, executionPlan: plan } = data;

  const rows = [
    { label: "Required Attainment", value: `${Math.round(plan.requiredAttainment * 100)}%` },
    { label: "Deals Required", value: Math.ceil(plan.dealsRequired).toString() },
    { label: "Opportunities Needed", value: Math.ceil(plan.oppsRequired).toString() },
    { label: "Meetings Needed", value: Math.ceil(plan.meetingsRequired).toString() },
    { label: "Weekly Meetings", value: Math.ceil(plan.weeklyMeetings).toString() },
    { label: "Meetings / Day", value: plan.dailyMeetings.toFixed(1) },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-lg">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          <span className="font-bold text-foreground tracking-tight">EarnPlan</span>
          <span className="text-xs text-muted-foreground ml-2">Shared Plan</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 md:p-8"
        >
          <div className="flex items-center gap-2 mb-5">
            <Target className="w-4 h-4 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Income Goal
            </span>
            <span className="metric-value text-primary ml-auto">
              {formatDollar(profile.incomeGoal)}
            </span>
          </div>

          <div className="border-t border-border/40 mb-3" />

          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3">
            Execution Plan
          </h3>

          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between py-2">
              <span className="text-sm text-muted-foreground">{row.label}</span>
              <span className="font-mono font-semibold text-foreground">{row.value}</span>
            </div>
          ))}

          <div className="border-t border-border/40 mt-2 pt-4">
            <p className="formula-text">
              Monthly pipeline needed: {formatDollar(plan.monthlyPipeline)}
            </p>
          </div>
        </motion.div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          This is a read-only view shared by a rep using EarnPlan.
        </p>
      </main>
    </div>
  );
}
