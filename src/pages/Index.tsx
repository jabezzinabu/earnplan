import { useState, useMemo, useEffect, useRef } from "react";
import { CalculatorInputs } from "@/types/calculator";
import { calculate } from "@/lib/calculations";
import { loadProfile, solveForAttainment } from "@/lib/income-plan";
import { loadProfileFromSupabase } from "@/lib/supabase-data";
import { useAuth } from "@/contexts/AuthContext";
import { SEGMENT_DEFAULTS } from "@/lib/presets";
import ExecutiveSummary from "@/components/calculator/ExecutiveSummary";
import InputPanel from "@/components/calculator/InputPanel";
import OutputPanel from "@/components/calculator/OutputPanel";
import ScenarioBar from "@/components/calculator/ScenarioBar";
import AppLayout from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { toast } from "@/hooks/use-toast";

const DEFAULT_INPUTS: CalculatorInputs = {
  annualQuota: 1_000_000,
  acv: 50_000,
  quotaAttainment: 1.0,
  oppToCloseRate: 0.25,
  meetingToOppRate: 0.5,
  pipelineCoverageMultiple: 3,
  salesCycleDays: 60,
  workingDaysPerWeek: 5,
  workingWeeksPerYear: 48,
  channelMix: { calls: 40, emails: 30, linkedin: 20, dropins: 10 },
  segment: "Mid-Market",
  industry: "HR/HCM",
  salesMotion: "Mostly outbound",
  useOverrides: false,
  overrideBookingRates: { calls: 0.02, emails: 0.008, linkedin: 0.012, dropins: 0.03 },
};

export default function Index() {
  const { user } = useAuth();
  const [inputs, setInputs] = useState<CalculatorInputs>(DEFAULT_INPUTS);
  const [compPlan, setCompPlan] = useState<CalculatorInputs["annualQuota"] | null>(null);
  const [profileCompPlan, setProfileCompPlan] = useState<any>(null);
  const outputs = useMemo(() => calculate(inputs), [inputs]);
  const isFirstRender = useRef(true);
  const profileLoaded = useRef(false);

  // Load profile data to pre-populate and show income projection
  useEffect(() => {
    if (profileLoaded.current) return;
    profileLoaded.current = true;

    const loadProfileData = async () => {
      let p = null;
      if (user) {
        p = await loadProfileFromSupabase(user.id);
      }
      if (!p) {
        p = loadProfile();
      }
      if (p) {
        setProfileCompPlan(p.compPlan);
        // Compute required attainment from income goal
        const requiredVariable = p.incomeGoal - p.compPlan.baseSalary;
        const requiredAttainment = solveForAttainment(p.compPlan, requiredVariable);
        setInputs((prev) => ({
          ...prev,
          annualQuota: p!.compPlan.annualQuota,
          acv: p!.assumptions.acv,
          quotaAttainment: requiredAttainment,
          oppToCloseRate: p!.assumptions.winRate,
          meetingToOppRate: p!.assumptions.meetingToOppRate,
          pipelineCoverageMultiple: p!.assumptions.coverageMultiple,
          salesCycleDays: p!.assumptions.salesCycleDays,
          workingDaysPerWeek: p!.assumptions.workingDaysPerWeek,
          workingWeeksPerYear: p!.assumptions.workingWeeksPerYear,
          segment: p!.assumptions.segment,
          industry: p!.assumptions.industry,
          salesMotion: p!.assumptions.salesMotion,
        }));
      }
    };
    loadProfileData();
  }, [user]);

  // Auto-populate segment defaults when segment changes
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const defaults = SEGMENT_DEFAULTS[inputs.segment];
    if (defaults) {
      setInputs((prev) => ({
        ...prev,
        annualQuota: defaults.annualQuota,
        acv: defaults.acv,
        oppToCloseRate: defaults.oppToCloseRate,
        meetingToOppRate: defaults.meetingToOppRate,
        salesCycleDays: defaults.salesCycleDays,
        pipelineCoverageMultiple: defaults.pipelineCoverageMultiple,
        channelMix: { ...defaults.channelMix },
      }));
      toast({
        title: `Defaults updated for ${inputs.segment}`,
        description: "All inputs adjusted to segment benchmarks. You can still customize.",
      });
    }
  }, [inputs.segment]);

  // Load scenario from Scenarios page navigation
  useEffect(() => {
    const stored = sessionStorage.getItem("load-scenario");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setInputs({ ...DEFAULT_INPUTS, ...parsed });
      } catch {}
      sessionStorage.removeItem("load-scenario");
    }
  }, []);

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Scenario actions bar */}
        <div className="flex items-center justify-between">
          <div />
          <ScenarioBar inputs={inputs} outputs={outputs} onLoadScenario={setInputs} />
        </div>

        {/* Executive Summary */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <ExecutiveSummary
            outputs={outputs}
            attainment={inputs.quotaAttainment}
            salesCycleDays={inputs.salesCycleDays}
            compPlan={profileCompPlan}
          />
        </motion.div>

        {/* Calculator Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="glass-card p-5">
              <h2 className="section-title mb-4">Inputs</h2>
              <InputPanel inputs={inputs} onChange={setInputs} />
            </div>
          </div>
          <div className="lg:col-span-7 xl:col-span-8">
            <h2 className="section-title mb-3">Results</h2>
            <OutputPanel outputs={outputs} salesCycleDays={inputs.salesCycleDays} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
