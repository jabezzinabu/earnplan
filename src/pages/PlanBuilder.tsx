import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Target, ArrowRight, ArrowLeft, ChevronDown, Share2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import RealityScoreCard from "@/components/onboarding/RealityScoreCard";
import { CommissionPlan, SalesAssumptions, Segment, Industry, SalesMotion } from "@/types/calculator";
import { deriveCommissionRates, calculateCommission } from "@/lib/commission";
import { reverseEngineerPlan, solveForAttainment, formatDollar } from "@/lib/income-plan";
import { SEGMENT_DEFAULTS } from "@/lib/presets";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

const SEGMENTS: Segment[] = ["SMB", "Mid-Market", "Enterprise"];
const INDUSTRIES: Industry[] = ["HR/HCM", "AI/DevTools", "MarTech", "FinTech", "Other"];
const MOTIONS: SalesMotion[] = ["Mostly outbound", "Mixed inbound/outbound", "Mostly inbound"];

const GOAL_PRESETS = [150_000, 200_000, 250_000, 300_000];
const ATTAINMENT_LEVELS = [0.8, 1.0, 1.25, 1.5];

export default function PlanBuilderPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Income goal
  const [incomeGoal, setIncomeGoal] = useState(200_000);
  const [customGoal, setCustomGoal] = useState(false);

  // Comp plan
  const [baseSalary, setBaseSalary] = useState(75000);
  const [ote, setOte] = useState(150000);
  const [annualQuota, setAnnualQuota] = useState(1000000);
  const [model, setModel] = useState<"simple" | "tiered">("tiered");

  // Sales profile
  const [segment, setSegment] = useState<Segment>("Mid-Market");
  const [industry, setIndustry] = useState<Industry>("HR/HCM");
  const [salesMotion, setSalesMotion] = useState<SalesMotion>("Mixed inbound/outbound");
  const [acv, setAcv] = useState(50000);
  const [winRate, setWinRate] = useState(25);
  const [meetingToOppRate, setMeetingToOppRate] = useState(50);

  const [calculated, setCalculated] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const applySegmentDefaults = (seg: Segment) => {
    setSegment(seg);
    const defaults = SEGMENT_DEFAULTS[seg];
    setAcv(defaults.acv);
    setWinRate(Math.round(defaults.oppToCloseRate * 100));
    setMeetingToOppRate(Math.round(defaults.meetingToOppRate * 100));
    setAnnualQuota(defaults.annualQuota);
  };

  const compPlan: CommissionPlan = useMemo(() => {
    const rates = deriveCommissionRates(baseSalary, ote, annualQuota);
    return { baseSalary, ote, model, simpleRate: rates.simpleRate, tiers: rates.tiers, annualQuota };
  }, [baseSalary, ote, annualQuota, model]);

  const assumptions: SalesAssumptions = useMemo(() => ({
    acv, winRate: winRate / 100, meetingToOppRate: meetingToOppRate / 100,
    coverageMultiple: SEGMENT_DEFAULTS[segment].pipelineCoverageMultiple,
    salesCycleDays: SEGMENT_DEFAULTS[segment].salesCycleDays,
    segment, industry, salesMotion, workingWeeksPerYear: 48, workingDaysPerWeek: 5,
  }), [acv, winRate, meetingToOppRate, segment, industry, salesMotion]);

  const goalPlan = useMemo(
    () => reverseEngineerPlan(incomeGoal, compPlan, assumptions),
    [incomeGoal, compPlan, assumptions]
  );

  const requiredAttainmentPct = useMemo(
    () => Math.round(goalPlan.requiredAttainment * 100),
    [goalPlan]
  );

  const attainmentResults = useMemo(() =>
    ATTAINMENT_LEVELS.map(att => ({
      attainment: att,
      projection: calculateCommission(compPlan, att),
      execution: reverseEngineerPlan(calculateCommission(compPlan, att).totalComp, compPlan, assumptions),
    })),
    [compPlan, assumptions]
  );

  const parseCurrency = (val: string) => {
    const n = parseInt(val.replace(/[^0-9]/g, ""), 10);
    return isNaN(n) ? 0 : n;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo.svg" alt="EarnPlan" className="h-6" />
            </Link>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild size="sm" variant="outline">
                <Link to="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="sm" variant="ghost">
                  <Link to="/">Sign In</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/get-started">Get Started Free</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
            <Target className="w-4 h-4" />
            Income Goal Plan Builder
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Start With What You Want to Earn
          </h1>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto">
            Pick your income goal, enter your comp plan, and see exactly what it takes to get there — meetings, deals, pipeline, and a feasibility score.
          </p>
        </motion.div>

        {/* Income Goal Selection */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card p-5 sm:p-6 space-y-5">
          <h2 className="section-title">What do you want to earn?</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {GOAL_PRESETS.map(g => (
              <button
                key={g}
                onClick={() => { setIncomeGoal(g); setCustomGoal(false); }}
                className={`p-4 rounded-xl border text-center transition-all ${
                  incomeGoal === g && !customGoal
                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                    : "border-border/40 bg-secondary/30 hover:border-primary/40"
                }`}
              >
                <p className="text-xl font-bold font-mono text-foreground">{formatDollar(g)}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">per year</p>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCustomGoal(true)}
              className={`text-xs font-medium transition-colors ${customGoal ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              Custom amount
            </button>
            {customGoal && (
              <div className="relative max-w-[200px]">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-primary">$</span>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={incomeGoal.toLocaleString()}
                  onChange={e => setIncomeGoal(parseCurrency(e.target.value))}
                  className="pl-7 font-mono font-bold"
                  autoFocus
                />
              </div>
            )}
          </div>
        </motion.div>

        {/* Comp Plan */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5 sm:p-6 space-y-6">
          <h2 className="section-title">Your Comp Plan</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="input-group">
              <Label>Base Salary</Label>
              <Input type="text" inputMode="numeric" value={`$${baseSalary.toLocaleString()}`} onChange={e => setBaseSalary(parseCurrency(e.target.value))} />
            </div>
            <div className="input-group">
              <Label>OTE</Label>
              <Input type="text" inputMode="numeric" value={`$${ote.toLocaleString()}`} onChange={e => setOte(parseCurrency(e.target.value))} />
            </div>
            <div className="input-group">
              <Label>Annual Quota</Label>
              <Input type="text" inputMode="numeric" value={`$${annualQuota.toLocaleString()}`} onChange={e => setAnnualQuota(parseCurrency(e.target.value))} />
            </div>
          </div>
          <div className="input-group max-w-xs">
            <Label>Commission Model</Label>
            <Select value={model} onValueChange={v => setModel(v as "simple" | "tiered")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="simple">Simple % of Revenue</SelectItem>
                <SelectItem value="tiered">Tiered Accelerators</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sales Profile */}
          <div className="border-t border-border/30 pt-4">
            <button onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-2 w-full text-left">
              <h2 className="section-title">Sales Profile</h2>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showProfile ? "rotate-180" : ""}`} />
              {!showProfile && (
                <span className="text-xs text-muted-foreground ml-auto font-mono">
                  {segment} · {acv.toLocaleString()} ACV · {winRate}% win rate
                </span>
              )}
            </button>
            {showProfile && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="input-group">
                    <Label>Segment</Label>
                    <Select value={segment} onValueChange={v => applySegmentDefaults(v as Segment)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{SEGMENTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="input-group">
                    <Label>Industry</Label>
                    <Select value={industry} onValueChange={v => setIndustry(v as Industry)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="input-group">
                    <Label>Sales Motion</Label>
                    <Select value={salesMotion} onValueChange={v => setSalesMotion(v as SalesMotion)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{MOTIONS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs"><Label>ACV</Label><span className="font-mono text-foreground">{formatDollar(acv)}</span></div>
                    <Slider value={[acv]} onValueChange={([v]) => setAcv(v)} min={5000} max={500000} step={5000} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs"><Label>Win Rate</Label><span className="font-mono text-foreground">{winRate}%</span></div>
                    <Slider value={[winRate]} onValueChange={([v]) => setWinRate(v)} min={5} max={60} step={1} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs"><Label>Meeting → Opp Rate</Label><span className="font-mono text-foreground">{meetingToOppRate}%</span></div>
                    <Slider value={[meetingToOppRate]} onValueChange={([v]) => setMeetingToOppRate(v)} min={10} max={80} step={5} />
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <Button onClick={() => setCalculated(true)} size="lg" className="w-full sm:w-auto gap-2">
            <Target className="w-4 h-4" />
            Build My Plan
          </Button>
        </motion.div>

        {/* Results */}
        {calculated && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Goal Summary */}
            <div className="glass-card p-5 sm:p-6 space-y-4">
              <h2 className="section-title">Your Path to {formatDollar(incomeGoal)}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-xl bg-primary/10 border border-primary/20">
                  <p className="text-xs text-muted-foreground mb-1">Required Attainment</p>
                  <p className="text-2xl font-mono font-bold text-primary">{requiredAttainmentPct}%</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-primary/10 border border-primary/20">
                  <p className="text-xs text-muted-foreground mb-1">Required Revenue</p>
                  <p className="text-2xl font-mono font-bold text-primary">{formatDollar(goalPlan.requiredRevenue)}</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-secondary/50 col-span-2 sm:col-span-1">
                  <p className="text-xs text-muted-foreground mb-1">Above/Below OTE</p>
                  <p className={`text-2xl font-mono font-bold ${incomeGoal >= ote ? "text-primary" : "text-orange-400"}`}>
                    {incomeGoal >= ote ? "+" : ""}{formatDollar(incomeGoal - ote)}
                  </p>
                </div>
              </div>
              {requiredAttainmentPct > 100 && (
                <p className="text-xs text-muted-foreground italic">
                  Earning {formatDollar(incomeGoal)} requires exceeding quota by {requiredAttainmentPct - 100}%.
                  {model === "tiered" && " Tiered accelerators help — your effective rate increases above 100%."}
                </p>
              )}
            </div>

            {/* Execution Breakdown */}
            <div className="glass-card p-5 sm:p-6 space-y-4">
              <h2 className="section-title">Execution Breakdown</h2>
              <p className="text-xs text-muted-foreground">
                What it takes every week to earn <span className="text-primary font-semibold">{formatDollar(incomeGoal)}</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Meetings / Week", value: goalPlan.weeklyMeetings.toFixed(1), highlight: true },
                  { label: "Deals / Month", value: (goalPlan.dealsRequired / 12).toFixed(1), highlight: true },
                  { label: "Opps / Month", value: (goalPlan.oppsRequired / 12).toFixed(1), highlight: false },
                  { label: "Monthly Pipeline", value: formatDollar(goalPlan.monthlyPipeline), highlight: false },
                ].map(m => (
                  <div key={m.label} className={`text-center p-3 rounded-lg ${m.highlight ? "bg-primary/10 border border-primary/20" : "bg-secondary/50"}`}>
                    <p className="text-xs text-muted-foreground mb-1">{m.label}</p>
                    <p className={`font-mono font-bold text-lg ${m.highlight ? "text-primary" : "text-foreground"}`}>{m.value}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-border/30 pt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Annual Deals", value: Math.ceil(goalPlan.dealsRequired).toString() },
                  { label: "Annual Opps", value: Math.ceil(goalPlan.oppsRequired).toString() },
                  { label: "Annual Meetings", value: Math.ceil(goalPlan.meetingsRequired).toString() },
                  { label: "Meetings / Day", value: goalPlan.dailyMeetings.toFixed(1) },
                ].map(r => (
                  <div key={r.label} className="text-center">
                    <p className="text-[11px] text-muted-foreground">{r.label}</p>
                    <p className="text-xs font-mono text-foreground font-medium">{r.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Attainment Table */}
            <div className="glass-card p-5 sm:p-6 space-y-4">
              <h2 className="section-title">Income at Every Attainment Level</h2>
              <div className="overflow-x-auto -mx-2">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/30">
                      <th className="text-left py-2 px-2 text-xs text-muted-foreground font-medium">Attainment</th>
                      <th className="text-right py-2 px-2 text-xs text-muted-foreground font-medium">Revenue</th>
                      <th className="text-right py-2 px-2 text-xs text-muted-foreground font-medium">Variable</th>
                      <th className="text-right py-2 px-2 text-xs text-muted-foreground font-medium">Total Comp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attainmentResults.map(({ attainment, projection }) => {
                      const isGoalLevel = Math.abs(projection.totalComp - incomeGoal) < 1000;
                      return (
                        <tr key={attainment} className={`border-b border-border/20 ${attainment === 1.0 ? "bg-primary/5" : ""}`}>
                          <td className="py-2.5 px-2 font-mono font-semibold">
                            {Math.round(attainment * 100)}%
                            {attainment === 1.0 && <span className="ml-1.5 text-[10px] text-primary font-medium">OTE</span>}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono text-muted-foreground">{formatDollar(projection.revenue)}</td>
                          <td className="py-2.5 px-2 text-right font-mono text-muted-foreground">{formatDollar(projection.variableComp)}</td>
                          <td className={`py-2.5 px-2 text-right font-mono font-semibold ${attainment === 1.0 ? "text-primary" : "text-foreground"}`}>
                            {formatDollar(projection.totalComp)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Reality Score */}
            <RealityScoreCard compPlan={compPlan} assumptions={assumptions} />

            {/* CTA */}
            {!user && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card p-6 text-center space-y-4 glow-teal">
                <h2 className="text-lg font-bold text-foreground">Save Your Plan & Track Progress</h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Create a free account to save this plan, track your weekly activity, and see if you're on pace to hit {formatDollar(incomeGoal)}.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button asChild size="lg" className="gap-2">
                    <Link to="/get-started"><Save className="w-4 h-4" /> Get Started Free</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="gap-2">
                    <Link to="/calculator"><ArrowRight className="w-4 h-4" /> Try the Calculator</Link>
                  </Button>
                </div>
              </motion.div>
            )}

            {user && (
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild variant="outline" className="gap-2">
                  <Link to="/dashboard"><ArrowRight className="w-4 h-4" /> Go to Dashboard</Link>
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
