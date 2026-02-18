import { useState, useMemo } from "react";
import { CalculatorInputs } from "@/types/calculator";
import { calculate } from "@/lib/calculations";
import ExecutiveSummary from "@/components/calculator/ExecutiveSummary";
import InputPanel from "@/components/calculator/InputPanel";
import OutputPanel from "@/components/calculator/OutputPanel";
import ScenarioBar from "@/components/calculator/ScenarioBar";
import { motion } from "framer-motion";

const DEFAULT_INPUTS: CalculatorInputs = {
  annualQuota: 1_000_000,
  acv: 50_000,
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">
              Quota Reverse Engineer
            </h1>
            <p className="text-xs text-muted-foreground">Sales Activity Planner</p>
          </div>
          <ScenarioBar inputs={inputs} outputs={outputs} onLoadScenario={setInputs} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        {/* Executive Summary */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <ExecutiveSummary outputs={outputs} />
        </motion.div>

        {/* Calculator Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Inputs */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="glass-card p-4">
              <h2 className="section-title mb-4">Inputs</h2>
              <InputPanel inputs={inputs} onChange={setInputs} />
            </div>
          </div>

          {/* Outputs */}
          <div className="lg:col-span-7 xl:col-span-8">
            <h2 className="section-title mb-3">Results</h2>
            <OutputPanel outputs={outputs} salesCycleDays={inputs.salesCycleDays} />
          </div>
        </div>
      </main>
    </div>
  );
}
