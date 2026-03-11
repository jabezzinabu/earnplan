import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import ExecutionPlanCard from "@/components/dashboard/ExecutionPlanCard";
import PaceTracker from "@/components/dashboard/PaceTracker";
import ScenarioQuickView from "@/components/dashboard/ScenarioQuickView";
import WeeklyInputModal from "@/components/dashboard/WeeklyInputModal";
import {
  loadProfile,
  loadWeeklyData,
  saveWeeklyData,
  reverseEngineerPlan,
  getProjectedEarnings,
  calculatePaceStatus,
  formatDollar,
} from "@/lib/income-plan";
import { WeeklyPerformance, PaceStatus } from "@/types/calculator";
import { toast } from "@/hooks/use-toast";

const STATUS_CONFIG: Record<PaceStatus, { emoji: string; label: string; color: string }> = {
  "on-pace": { emoji: "🟢", label: "On Pace", color: "text-primary" },
  "slightly-behind": { emoji: "🟡", label: "Slightly Behind", color: "text-accent" },
  "off-pace": { emoji: "🔴", label: "Off Pace", color: "text-destructive" },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const profile = loadProfile();
  const [weeklyData, setWeeklyData] = useState<WeeklyPerformance[]>(loadWeeklyData());

  const executionPlan = useMemo(
    () => profile ? reverseEngineerPlan(profile.incomeGoal, profile.compPlan, profile.assumptions) : null,
    [profile]
  );

  const projected = profile && executionPlan
    ? getProjectedEarnings(profile, weeklyData, executionPlan)
    : 0;
  const status = profile ? calculatePaceStatus(projected, profile.incomeGoal) : "off-pace" as PaceStatus;
  const statusCfg = STATUS_CONFIG[status];

  useEffect(() => {
    if (!profile) {
      navigate("/get-started");
    }
  }, [profile, navigate]);

  if (!profile || !executionPlan) return null;

  // Current week data
  const thisWeek = weeklyData.length > 0 ? weeklyData[weeklyData.length - 1] : null;

  const paceItems = [
    {
      label: "Meetings",
      current: thisWeek?.meetingsHeld ?? 0,
      target: Math.ceil(executionPlan.weeklyMeetings),
    },
    {
      label: "Opportunities",
      current: thisWeek?.oppsCreated ?? 0,
      target: Math.ceil(
        executionPlan.oppsRequired / profile.assumptions.workingWeeksPerYear
      ),
    },
  ];

  const handleWeeklyLog = (data: WeeklyPerformance) => {
    // Replace if same week, otherwise append
    const idx = weeklyData.findIndex((w) => w.weekStart === data.weekStart);
    const updated = [...weeklyData];
    if (idx >= 0) {
      updated[idx] = data;
    } else {
      updated.push(data);
    }
    setWeeklyData(updated);
    saveWeeklyData(updated);
    toast({ title: "Week logged!", description: "Your pace has been updated." });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5 md:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Income Goal
              </p>
              <p className="metric-value-lg text-primary">
                {formatDollar(profile.incomeGoal)}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Projected Earnings
              </p>
              <p className="metric-value-lg text-foreground">
                {formatDollar(projected)}
              </p>
              <p className={`text-sm font-medium mt-0.5 ${statusCfg.color}`}>
                {statusCfg.emoji} {statusCfg.label}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <ExecutionPlanCard plan={executionPlan} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-5"
          >
            <div className="flex items-center justify-between">
              <div />
              <WeeklyInputModal onSave={handleWeeklyLog} />
            </div>
            <PaceTracker items={paceItems} />
          </motion.div>
        </div>

        {/* Scenario quick view */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <ScenarioQuickView
            compPlan={profile.compPlan}
            assumptions={profile.assumptions}
            currentWeeklyMeetings={Math.ceil(executionPlan.weeklyMeetings)}
          />
        </motion.div>
      </div>
    </AppLayout>
  );
}
