import { useState, useMemo, useEffect } from "react";
import { CalculatorInputs } from "@/types/calculator";
import { calculate } from "@/lib/calculations";
import ExecutiveSummary from "@/components/calculator/ExecutiveSummary";
import InputPanel from "@/components/calculator/InputPanel";
import OutputPanel from "@/components/calculator/OutputPanel";
import ScenarioBar from "@/components/calculator/ScenarioBar";
import AppLayout from "@/components/layout/AppLayout";
import { motion } from "framer-motion";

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
  const [inputs, setInputs] = useState<CalculatorInputs>(DEFAULT_INPUTS);
  const outputs = useMemo(() => calculate(inputs), [inputs]);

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
          <ExecutiveSummary outputs={outputs} attainment={inputs.quotaAttainment} />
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
