import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommissionPlan, SalesAssumptions, EarnPlanProfile } from "@/types/calculator";
import { DEFAULT_PLAN, deriveCommissionRates } from "@/lib/commission";
import { SEGMENT_DEFAULTS } from "@/lib/presets";
import { reverseEngineerPlan, saveProfile } from "@/lib/income-plan";
import { saveProfileToSupabase, saveScenarioToSupabase } from "@/lib/supabase-data";
import { useAuth } from "@/contexts/AuthContext";
import { RealisticScenario } from "@/lib/assumption-coach";
import StepIncomeGoal from "@/components/onboarding/StepIncomeGoal";
import StepCompPlan from "@/components/onboarding/StepCompPlan";
import StepAssumptions from "@/components/onboarding/StepAssumptions";
import AssumptionCoach from "@/components/onboarding/AssumptionCoach";
import StepPreview from "@/components/onboarding/StepPreview";
import { toast } from "@/hooks/use-toast";

const STEP_COUNT = 5;

const defaultAssumptions: SalesAssumptions = {
  acv: SEGMENT_DEFAULTS["Mid-Market"].acv,
  winRate: SEGMENT_DEFAULTS["Mid-Market"].oppToCloseRate,
  meetingToOppRate: SEGMENT_DEFAULTS["Mid-Market"].meetingToOppRate,
  coverageMultiple: SEGMENT_DEFAULTS["Mid-Market"].pipelineCoverageMultiple,
  salesCycleDays: SEGMENT_DEFAULTS["Mid-Market"].salesCycleDays,
  segment: "Mid-Market",
  industry: "HR/HCM",
  salesMotion: "Mostly outbound",
  workingWeeksPerYear: 48,
  workingDaysPerWeek: 5,
};

export default function Onboarding() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [incomeGoal, setIncomeGoal] = useState(200_000);
  const [compPlan, setCompPlan] = useState<CommissionPlan>(() => {
    const rates = deriveCommissionRates(DEFAULT_PLAN.baseSalary, DEFAULT_PLAN.ote, DEFAULT_PLAN.annualQuota);
    return { ...DEFAULT_PLAN, simpleRate: rates.simpleRate, tiers: rates.tiers };
  });
  const [assumptions, setAssumptions] = useState<SalesAssumptions>(defaultAssumptions);

  const executionPlan = useMemo(
    () => reverseEngineerPlan(incomeGoal, compPlan, assumptions),
    [incomeGoal, compPlan, assumptions]
  );

  const canAdvance = () => {
    if (step === 0) return incomeGoal > 0;
    if (step === 1) return compPlan.baseSalary > 0 && compPlan.ote > compPlan.baseSalary;
    if (step === 2) return assumptions.acv > 0 && assumptions.winRate > 0;
    // Step 3 (AssumptionCoach) handles its own advancement
    return true;
  };

  const handleSave = async () => {
    const profile: EarnPlanProfile = { incomeGoal, compPlan, assumptions };
    saveProfile(profile);

    if (user) {
      await saveProfileToSupabase(user.id, profile);
      // Also save as a scenario so it appears on the Scenarios page
      const scenarioName = `My Plan – ${new Date().toLocaleDateString()}`;
      await saveScenarioToSupabase(user.id, scenarioName, profile, executionPlan);
    }

    toast({ title: "Plan saved!", description: "Your income plan is ready." });
    navigate("/dashboard");
  };

  const handleApplyBenchmarks = (scenario: RealisticScenario) => {
    setAssumptions((prev) => ({
      ...prev,
      winRate: scenario.winRate,
      meetingToOppRate: scenario.meetingToOppRate,
      acv: scenario.acv,
      coverageMultiple: scenario.coverageMultiple,
    }));
    setStep(4); // Advance to Preview
  };

  const next = () => setStep((s) => Math.min(s + 1, STEP_COUNT - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  // Steps 0-2 use standard nav, step 3 (coach) handles its own buttons, step 4 has Save
  const showNavButtons = step !== 3;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress bar */}
      <div className="border-b border-border/30 bg-background/80 backdrop-blur-lg">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">
              Step {step + 1} of {STEP_COUNT}
            </span>
            <span className="text-xs text-primary font-medium">EarnPlan</span>
          </div>
          <div className="h-1 bg-secondary rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              animate={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              {step === 0 && (
                <StepIncomeGoal value={incomeGoal} onChange={setIncomeGoal} />
              )}
              {step === 1 && (
                <StepCompPlan plan={compPlan} onChange={setCompPlan} />
              )}
              {step === 2 && (
                <StepAssumptions assumptions={assumptions} onChange={setAssumptions} />
              )}
              {step === 3 && (
                <AssumptionCoach
                  assumptions={assumptions}
                  onContinue={() => setStep(4)}
                  onApplyBenchmarks={handleApplyBenchmarks}
                />
              )}
              {step === 4 && (
                <StepPreview plan={executionPlan} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation buttons */}
      {showNavButtons && (
        <div className="border-t border-border/30 bg-background/80 backdrop-blur-lg">
          <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={step === 0 ? () => navigate("/") : prev}
              className="gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              {step === 0 ? "Home" : "Back"}
            </Button>

            {step < STEP_COUNT - 1 ? (
              <Button onClick={next} disabled={!canAdvance()} className="gap-1">
                Next
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={handleSave} className="gap-1">
                <Save className="w-4 h-4" />
                Save My Plan
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
