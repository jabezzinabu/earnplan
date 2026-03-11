import { useState, useMemo, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import ExecutionPlanCard from "@/components/dashboard/ExecutionPlanCard";
import PaceTracker from "@/components/dashboard/PaceTracker";
import ScenarioQuickView from "@/components/dashboard/ScenarioQuickView";
import WeeklyInputModal from "@/components/dashboard/WeeklyInputModal";
import { useAuth } from "@/contexts/AuthContext";
import {
  loadProfile,
  loadWeeklyData,
  saveWeeklyData,
  reverseEngineerPlan,
  getProjectedEarnings,
  calculatePaceStatus,
  formatDollar,
} from "@/lib/income-plan";
import {
  loadProfileFromSupabase,
  loadWeeklyFromSupabase,
  saveWeeklyToSupabase,
  createSharedPlan,
} from "@/lib/supabase-data";
import { exportPlanCSV } from "@/lib/csv-export";
import { EarnPlanProfile, WeeklyPerformance, PaceStatus } from "@/types/calculator";
import { Button } from "@/components/ui/button";
import { Share2, Copy, Check, Download, Plug, LogIn } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { DashboardHeaderSkeleton, ExecutionCardSkeleton, PaceTrackerSkeleton } from "@/components/ui/skeleton-cards";

const STATUS_CONFIG: Record<PaceStatus, { emoji: string; label: string; color: string }> = {
  "on-pace": { emoji: "🟢", label: "On Pace", color: "text-primary" },
  "slightly-behind": { emoji: "🟡", label: "Slightly Behind", color: "text-accent" },
  "off-pace": { emoji: "🔴", label: "Off Pace", color: "text-destructive" },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState<EarnPlanProfile | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    let p: EarnPlanProfile | null = null;
    let w: WeeklyPerformance[] = [];

    if (user) {
      p = await loadProfileFromSupabase(user.id);
      w = await loadWeeklyFromSupabase(user.id);
    }

    // Fallback to localStorage
    if (!p) {
      p = loadProfile();
      w = loadWeeklyData();
    }

    setProfile(p);
    setWeeklyData(w);
    setLoading(false);

    if (!p) {
      navigate("/get-started");
    }
  };

  const executionPlan = useMemo(
    () => profile ? reverseEngineerPlan(profile.incomeGoal, profile.compPlan, profile.assumptions) : null,
    [profile]
  );

  const projected = profile && executionPlan
    ? getProjectedEarnings(profile, weeklyData, executionPlan)
    : 0;
  const status = profile ? calculatePaceStatus(projected, profile.incomeGoal) : "off-pace" as PaceStatus;
  const statusCfg = STATUS_CONFIG[status];

  if (loading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <DashboardHeaderSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ExecutionCardSkeleton />
            <PaceTrackerSkeleton />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!profile || !executionPlan) return null;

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

  const handleWeeklyLog = async (data: WeeklyPerformance) => {
    const idx = weeklyData.findIndex((w) => w.weekStart === data.weekStart);
    const updated = [...weeklyData];
    if (idx >= 0) {
      updated[idx] = data;
    } else {
      updated.push(data);
    }
    setWeeklyData(updated);
    saveWeeklyData(updated);

    if (user) {
      await saveWeeklyToSupabase(user.id, data);
    }

    toast({ title: "Week logged!", description: "Your pace has been updated." });
  };

  const handleExportCSV = () => {
    if (profile && executionPlan) {
      exportPlanCSV(profile, executionPlan);
      toast({ title: "CSV exported!" });
    }
  };

  const integrationSettings = (() => {
    try {
      const raw = localStorage.getItem("earnplan-settings");
      return raw ? JSON.parse(raw).integrations : null;
    } catch { return null; }
  })();
  const hasIntegrations = integrationSettings && Object.values(integrationSettings).some(Boolean);

  const handleShare = async () => {
    if (!user) {
      toast({ title: "Sign in required", description: "Sign in with Google to share your plan.", variant: "destructive" });
      return;
    }
    const token = await createSharedPlan(user.id, { profile, executionPlan });
    if (token) {
      const url = `${window.location.origin}/plan/${token}`;
      setShareUrl(url);
      toast({ title: "Share link created!" });
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Guest banner */}
        {!user && (
          <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 flex items-center gap-3">
            <LogIn className="w-4 h-4 text-primary shrink-0" />
            <p className="text-sm text-foreground">
              Sign in to save your plan and track progress across sessions.
            </p>
          </div>
        )}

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

          {/* Share & Export section */}
          <div className="mt-4 pt-4 border-t border-border/30 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={handleShare}>
              <Share2 className="w-4 h-4" />
              Share Plan
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExportCSV}>
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
            {shareUrl && (
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <code className="text-xs text-muted-foreground truncate flex-1 bg-secondary/50 px-2 py-1 rounded">
                  {shareUrl}
                </code>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            )}
          </div>

          {/* Sync Status */}
          <div className="mt-3 pt-3 border-t border-border/20 flex items-center gap-2 text-xs text-muted-foreground">
            <Plug className="w-3.5 h-3.5" />
            {hasIntegrations ? (
              <span>CRM integrations active · <Link to="/settings" className="text-primary hover:underline">Manage</Link></span>
            ) : (
              <span>No integrations connected · <Link to="/settings" className="text-primary hover:underline">Configure in Settings</Link></span>
            )}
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
