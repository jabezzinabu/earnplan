import { useState, useMemo, useEffect, useCallback } from "react";
import { CommissionPlan, SalesAssumptions, ExecutionPlan } from "@/types/calculator";
import { projectIncome, scenarioDelta, formatDollar, solveForAttainment } from "@/lib/income-plan";
import { Sparkles, TrendingUp, Minus, Plus, ArrowUpRight, RotateCcw } from "lucide-react";
import { motion, useSpring, useTransform } from "framer-motion";

interface Props {
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
  executionPlan: ExecutionPlan;
  targetEarnings: number;
}

function Stepper({
  label,
  value,
  displayValue,
  onDecrement,
  onIncrement,
  min,
  max,
}: {
  label: string;
  value: number;
  displayValue: string;
  onDecrement: () => void;
  onIncrement: () => void;
  min: number;
  max: number;
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <button
          onClick={onDecrement}
          disabled={value <= min}
          className="w-7 h-7 rounded-md border border-border/40 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-30 transition-colors"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="font-mono text-sm font-semibold text-foreground w-16 text-center">
          {displayValue}
        </span>
        <button
          onClick={onIncrement}
          disabled={value >= max}
          className="w-7 h-7 rounded-md border border-border/40 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-30 transition-colors"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

function AnimatedDollar({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 120, damping: 20 });
  const display = useTransform(spring, (v) => "$" + Math.round(v).toLocaleString("en-US"));
  const [text, setText] = useState(formatDollar(value));

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    return display.on("change", (v) => setText(v));
  }, [display]);

  return <span>{text}</span>;
}

export default function ScenarioQuickView({ compPlan, assumptions, executionPlan, targetEarnings }: Props) {
  const currentWeeklyMeetings = executionPlan.weeklyMeetings;
  const savedWinRatePct = Math.round(assumptions.winRate * 100);
  const savedAcv = assumptions.acv;

  // Default to SAVED values (not +1)
  const [meetings, setMeetings] = useState(currentWeeklyMeetings);
  const [winRatePct, setWinRatePct] = useState(savedWinRatePct);
  const [acv, setAcv] = useState(savedAcv);
  const [appliedIndex, setAppliedIndex] = useState<number | null>(null);

  // Sync defaults when profile changes
  useEffect(() => {
    setMeetings(currentWeeklyMeetings);
    setWinRatePct(Math.round(assumptions.winRate * 100));
    setAcv(assumptions.acv);
  }, [executionPlan.weeklyMeetings, assumptions.winRate, assumptions.acv]);

  const isAtDefault =
    meetings === currentWeeklyMeetings &&
    winRatePct === savedWinRatePct &&
    acv === savedAcv;

  const resetToDefaults = () => {
    setMeetings(currentWeeklyMeetings);
    setWinRatePct(savedWinRatePct);
    setAcv(savedAcv);
  };

  const baseline = useMemo(
    () => projectIncome(compPlan, assumptions, currentWeeklyMeetings),
    [compPlan, assumptions, currentWeeklyMeetings]
  );

  const projected = useMemo(() => {
    const modified: SalesAssumptions = {
      ...assumptions,
      winRate: winRatePct / 100,
      acv,
    };
    return projectIncome(compPlan, modified, meetings);
  }, [compPlan, assumptions, meetings, winRatePct, acv]);

  const delta = projected - baseline;

  // Compute required attainment for interactive scenario
  const interactiveAttainment = useMemo(() => {
    const modified: SalesAssumptions = { ...assumptions, winRate: winRatePct / 100, acv };
    const totalMeetings = meetings * modified.workingWeeksPerYear;
    const opps = totalMeetings * modified.meetingToOppRate;
    const deals = opps * modified.winRate;
    const revenue = deals * modified.acv;
    return compPlan.annualQuota > 0 ? revenue / compPlan.annualQuota : 0;
  }, [compPlan, assumptions, meetings, winRatePct, acv]);

  // Static preset scenarios
  const presets = useMemo(() => [
    {
      label: "+1 meeting/week",
      value: scenarioDelta(compPlan, assumptions, currentWeeklyMeetings, { meetingsDelta: 1 }),
      apply: () => { setMeetings(currentWeeklyMeetings + 1); setWinRatePct(savedWinRatePct); setAcv(savedAcv); },
    },
    {
      label: "+5% win rate",
      value: scenarioDelta(compPlan, assumptions, currentWeeklyMeetings, { winRateDelta: 0.05 }),
      apply: () => { setMeetings(currentWeeklyMeetings); setWinRatePct(savedWinRatePct + 5); setAcv(savedAcv); },
    },
    {
      label: "+$5K ACV",
      value: scenarioDelta(compPlan, assumptions, currentWeeklyMeetings, { acvDelta: 5000 }),
      apply: () => { setMeetings(currentWeeklyMeetings); setWinRatePct(savedWinRatePct); setAcv(savedAcv + 5000); },
    },
  ], [compPlan, assumptions, currentWeeklyMeetings, savedWinRatePct, savedAcv]);

  const handleApplyPreset = useCallback((index: number, apply: () => void) => {
    apply();
    setAppliedIndex(index);
    setTimeout(() => setAppliedIndex(null), 300);
  }, []);

  return (
    <div className="glass-card p-5 md:p-6 glow-teal" style={{ background: "hsl(222 20% 13%)" }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-5 h-5 text-primary" />
        <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">
          Your Income Upside
        </h3>
      </div>
      <p className="text-xs text-muted-foreground mb-5">
        Small changes. Big impact on your{" "}
        <span className="font-medium text-foreground">{formatDollar(targetEarnings)}</span> target.
      </p>

      {/* Interactive Controls */}
      <div className="space-y-0 mb-5 border-b border-border/20 pb-4">
        <Stepper
          label="Meetings / Week"
          value={meetings}
          displayValue={Number.isInteger(meetings) ? meetings.toString() : meetings.toFixed(1)}
          onDecrement={() => setMeetings((m) => Math.max(1, m - 1))}
          onIncrement={() => setMeetings((m) => Math.min(30, m + 1))}
          min={1}
          max={30}
        />
        <Stepper
          label="Win Rate"
          value={winRatePct}
          displayValue={`${winRatePct}%`}
          onDecrement={() => setWinRatePct((r) => Math.max(1, r - 1))}
          onIncrement={() => setWinRatePct((r) => Math.min(80, r + 1))}
          min={1}
          max={80}
        />
        <Stepper
          label="ACV"
          value={acv}
          displayValue={formatDollar(acv)}
          onDecrement={() => setAcv((a) => Math.max(1000, a - 1000))}
          onIncrement={() => setAcv((a) => Math.min(1000000, a + 1000))}
          min={1000}
          max={1000000}
        />
      </div>

      {/* Live Output */}
      <div className="rounded-lg bg-secondary/40 p-4 mb-5">
        {isAtDefault ? (
          <>
            <p className="text-xs text-muted-foreground mb-2">With your current plan:</p>
            <div className="flex items-baseline gap-3 mb-3">
              <span className="text-2xl font-bold font-mono text-primary">
                <AnimatedDollar value={baseline} />
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Your projected income at plan. Adjust the levers above to explore your upside.
            </p>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground">With these changes:</p>
              <button
                onClick={resetToDefaults}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset to plan
              </button>
            </div>
            <div className="flex items-baseline gap-3 mb-3">
              <span className="text-2xl font-bold font-mono text-primary">
                <AnimatedDollar value={projected} />
              </span>
              <span className={`text-sm font-mono flex items-center gap-1 ${delta >= 0 ? "text-primary" : "text-destructive"}`}>
                <TrendingUp className="w-3 h-3" />
                {delta >= 0 ? "+" : ""}{formatDollar(delta)} {delta >= 0 ? "↑" : "↓"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              <span className="text-muted-foreground">Required Attainment</span>
              <span className="font-mono text-foreground text-right">{Math.round(interactiveAttainment * 100)}%</span>
              <span className="text-muted-foreground">Meetings / Week</span>
              <span className="font-mono text-foreground text-right">{Number.isInteger(meetings) ? meetings : meetings.toFixed(1)}</span>
            </div>
          </>
        )}
      </div>

      {/* Static Preset Scenarios */}
      <div>
        <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">
          Quick wins <span className="normal-case text-muted-foreground/60">— tap to apply</span>
        </p>
        <div className="space-y-2">
          {presets.map((s, i) => {
            const d = s.value - baseline;
            const isApplied = appliedIndex === i;
            return (
              <div
                key={s.label}
                onClick={() => handleApplyPreset(i, s.apply)}
                className={`flex items-center justify-between py-3 px-4 rounded-lg border cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                  isApplied
                    ? "bg-primary/15 border-primary/40"
                    : "bg-[hsl(0_0%_100%/0.05)] border-[hsl(0_0%_100%/0.10)] hover:bg-[hsl(0_0%_100%/0.08)] hover:border-primary/30"
                }`}
              >
                <span className="text-sm text-foreground/90">{s.label}</span>
                <div className="flex items-center gap-2.5">
                  <span className={`text-xs font-mono font-semibold ${d >= 0 ? "text-primary" : "text-destructive"}`}>
                    {d >= 0 ? "+" : ""}{formatDollar(d)}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
                    → {formatDollar(s.value)}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-primary/70" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
