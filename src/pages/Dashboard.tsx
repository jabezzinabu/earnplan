import { useState, useMemo, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import ExecutionPlanCard from "@/components/dashboard/ExecutionPlanCard";
import ScenarioQuickView from "@/components/dashboard/ScenarioQuickView";
import WeeklyInputModal from "@/components/dashboard/WeeklyInputModal";
import EditPlanModal from "@/components/dashboard/EditPlanModal";
import AssumptionCoach from "@/components/onboarding/AssumptionCoach";

import { useAuth } from "@/contexts/AuthContext";
import { isProUser } from "@/lib/tier";
import UpgradeCTA from "@/components/ui/UpgradeCTA";
import {
  loadProfile,
  loadWeeklyData,
  saveWeeklyData,
  saveProfile,
  reverseEngineerPlan,
  formatDollar,
  isProfileCorrupted,
  clearLocalProfile,
} from "@/lib/income-plan";
import {
  loadProfileFromSupabase,
  loadWeeklyFromSupabase,
  saveWeeklyToSupabase,
  createSharedPlan,
  resetProfileInSupabase,
} from "@/lib/supabase-data";
import { exportPlanCSV } from "@/lib/csv-export";
import { EarnPlanProfile, WeeklyPerformance } from "@/types/calculator";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Share2, Copy, Check, Download, Plug, LogIn, SlidersHorizontal, Search, Pencil, RotateCcw, Target } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { DashboardHeaderSkeleton, ExecutionCardSkeleton } from "@/components/ui/skeleton-cards";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, tier } = useAuth();
  const [profile, setProfile] = useState<EarnPlanProfile | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showAdjust, setShowAdjust] = useState(false);
  const [showCoachModal, setShowCoachModal] = useState(false);
  const [showEditPlan, setShowEditPlan] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);

  // Adjustable overrides
  const [adjAcv, setAdjAcv] = useState<number | null>(null);
  const [adjWinRate, setAdjWinRate] = useState<number | null>(null);
  const [adjMeetingRate, setAdjMeetingRate] = useState<number | null>(null);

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

    if (!p) {
      p = loadProfile();
      w = loadWeeklyData();
    }

    // Corruption detection — loadProfile and loadProfileFromSupabase already
    // return null for corrupted data, but double-check here for edge cases
    if (p && isProfileCorrupted(p)) {
      clearLocalProfile();
      if (user) await resetProfileInSupabase(user.id);
      p = null;
      toast({
        title: "Let's set up your plan fresh",
        description: "We detected an issue with your saved plan. It only takes 2 minutes.",
      });
      navigate("/get-started");
      return;
    }

    if (p) {
      setProfile(p);
      setAdjAcv(p.assumptions.acv);
      setAdjWinRate(p.assumptions.winRate);
      setAdjMeetingRate(p.assumptions.meetingToOppRate);
    }
    setWeeklyData(w);
    setLoading(false);

    if (!p) {
      navigate("/get-started");
    }
  };

  const handleResetPlan = async () => {
    clearLocalProfile();
    if (user) await resetProfileInSupabase(user.id);
    setShowResetDialog(false);
    toast({ title: "Plan reset", description: "Let's set up your plan again." });
    navigate("/get-started");
  };

  const handleEditPlanSave = (updated: EarnPlanProfile) => {
    setProfile(updated);
    setAdjAcv(updated.assumptions.acv);
    setAdjWinRate(updated.assumptions.winRate);
    setAdjMeetingRate(updated.assumptions.meetingToOppRate);
  };

  const activeProfile = useMemo(() => {
    if (!profile) return null;
    return {
      ...profile,
      assumptions: {
        ...profile.assumptions,
        acv: adjAcv ?? profile.assumptions.acv,
        winRate: adjWinRate ?? profile.assumptions.winRate,
        meetingToOppRate: adjMeetingRate ?? profile.assumptions.meetingToOppRate,
      },
    };
  }, [profile, adjAcv, adjWinRate, adjMeetingRate]);

  const executionPlan = useMemo(
    () => activeProfile ? reverseEngineerPlan(activeProfile.incomeGoal, activeProfile.compPlan, activeProfile.assumptions) : null,
    [activeProfile]
  );

  // Saved execution plan — derived from original profile, never from adjust sliders
  const savedExecutionPlan = useMemo(
    () => profile ? reverseEngineerPlan(profile.incomeGoal, profile.compPlan, profile.assumptions) : null,
    [profile]
  );

  const targetEarnings = activeProfile ? activeProfile.incomeGoal : 0;

  if (loading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <DashboardHeaderSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ExecutionCardSkeleton />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!activeProfile || !executionPlan) return null;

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

    toast({ title: "Week logged!", description: "Your data has been saved." });
  };

  const handleExportCSV = () => {
    if (activeProfile && executionPlan) {
      exportPlanCSV(activeProfile, executionPlan);
      toast({ title: "CSV exported!" });
    }
  };

  const handleSaveAdjustments = () => {
    if (!activeProfile) return;
    saveProfile(activeProfile);
    setProfile(activeProfile);
    toast({ title: "Plan updated!", description: "Your assumptions have been saved." });
    setShowAdjust(false);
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
    const token = await createSharedPlan(user.id, { profile: activeProfile, executionPlan });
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
                Target Earnings
              </p>
              <p className="metric-value-lg text-primary">
                {formatDollar(targetEarnings)}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Required Attainment
              </p>
              <p className="metric-value-lg text-foreground">
                {Math.round(executionPlan.requiredAttainment * 100)}%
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
            <Button
              variant={showAdjust ? "default" : "outline"}
              size="sm"
              className="gap-1.5"
              onClick={() => setShowAdjust(!showAdjust)}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Adjust Plan
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-destructive hover:text-destructive"
              onClick={() => setShowResetDialog(true)}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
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

        {/* Adjust Plan Panel */}
        {showAdjust && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="glass-card p-5 space-y-4"
          >
            <h3 className="section-title">Adjust Assumptions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ACV</span>
                  <span className="font-mono text-foreground">{formatDollar(adjAcv ?? 0)}</span>
                </div>
                <Slider
                  value={[adjAcv ?? 0]}
                  onValueChange={([v]) => setAdjAcv(v)}
                  min={5000}
                  max={500000}
                  step={5000}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Win Rate</span>
                  <span className="font-mono text-foreground">{Math.round((adjWinRate ?? 0) * 100)}%</span>
                </div>
                <Slider
                  value={[Math.round((adjWinRate ?? 0) * 100)]}
                  onValueChange={([v]) => setAdjWinRate(v / 100)}
                  min={5}
                  max={80}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Meeting → Opp Rate</span>
                  <span className="font-mono text-foreground">{Math.round((adjMeetingRate ?? 0) * 100)}%</span>
                </div>
                <Slider
                  value={[Math.round((adjMeetingRate ?? 0) * 100)]}
                  onValueChange={([v]) => setAdjMeetingRate(v / 100)}
                  min={10}
                  max={90}
                  step={5}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => {
                if (profile) {
                  setAdjAcv(profile.assumptions.acv);
                  setAdjWinRate(profile.assumptions.winRate);
                  setAdjMeetingRate(profile.assumptions.meetingToOppRate);
                }
              }}>
                Reset
              </Button>
              <Button size="sm" onClick={handleSaveAdjustments}>
                Save Changes
              </Button>
            </div>
          </motion.div>
        )}

        {/* WHAT IF — Primary focal point */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {isProUser(tier) ? (
            <ScenarioQuickView
              compPlan={profile!.compPlan}
              assumptions={profile!.assumptions}
              executionPlan={savedExecutionPlan!}
              targetEarnings={profile!.incomeGoal}
            />
          ) : (
            <UpgradeCTA
              feature="Income Upside Simulator"
              description="See how small changes to your win rate, ACV, or meeting pace compound into massive earnings shifts."
            >
              <ScenarioQuickView
                compPlan={profile!.compPlan}
                assumptions={profile!.assumptions}
                executionPlan={savedExecutionPlan!}
                targetEarnings={profile!.incomeGoal}
              />
            </UpgradeCTA>
          )}
        </motion.div>


        {/* Execution Plan — Secondary, collapsible */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <ExecutionPlanCard plan={savedExecutionPlan!} assumptions={profile!.assumptions} compPlan={profile!.compPlan} />
        </motion.div>

        {/* Log This Week + Re-check + Edit Plan */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-3"
        >
          <WeeklyInputModal onSave={handleWeeklyLog} />
          <button
            onClick={() => setShowCoachModal(true)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            Re-check my assumptions
          </button>
          <button
            onClick={() => setShowEditPlan(true)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit my plan
          </button>
        </motion.div>
      </div>

      {/* Assumption Coach Modal */}
      <Dialog open={showCoachModal} onOpenChange={setShowCoachModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Assumption Check</DialogTitle>
          </DialogHeader>
          {showCoachModal && (
            <AssumptionCoach
              assumptions={activeProfile.assumptions}
              onContinue={() => setShowCoachModal(false)}
              onApplyBenchmarks={(scenario) => {
                if (profile) {
                  const updated: EarnPlanProfile = {
                    ...profile,
                    assumptions: {
                      ...profile.assumptions,
                      winRate: scenario.winRate,
                      meetingToOppRate: scenario.meetingToOppRate,
                      acv: scenario.acv,
                      coverageMultiple: scenario.coverageMultiple,
                    },
                  };
                  saveProfile(updated);
                  setProfile(updated);
                  setAdjAcv(scenario.acv);
                  setAdjWinRate(scenario.winRate);
                  setAdjMeetingRate(scenario.meetingToOppRate);
                  toast({ title: "Benchmarked assumptions applied!" });
                }
                setShowCoachModal(false);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Plan Modal */}
      {profile && (
        <EditPlanModal
          open={showEditPlan}
          onOpenChange={setShowEditPlan}
          profile={profile}
          userId={user?.id}
          onSave={handleEditPlanSave}
        />
      )}

      {/* Reset Plan Confirmation */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset your plan?</AlertDialogTitle>
            <AlertDialogDescription>
              This will clear your current income goal and execution plan. You'll be walked through setup again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetPlan} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Reset & Start Over
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
