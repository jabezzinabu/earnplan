import { useState, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Calculator as CalcIcon, ArrowRight, ArrowLeft, TrendingUp, ChevronDown, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import RealityScoreCard from "@/components/onboarding/RealityScoreCard";
import { CommissionPlan, SalesAssumptions, Segment, Industry, SalesMotion } from "@/types/calculator";
import { deriveCommissionRates } from "@/lib/commission";
import { calculateCommission } from "@/lib/commission";
import { reverseEngineerPlan, formatDollar } from "@/lib/income-plan";
import { SEGMENT_DEFAULTS } from "@/lib/presets";
import { useAuth } from "@/contexts/AuthContext";

const SEGMENTS: Segment[] = ["SMB", "Mid-Market", "Enterprise"];
const INDUSTRIES: Industry[] = ["HR/HCM", "AI/DevTools", "MarTech", "FinTech", "Other"];
const MOTIONS: SalesMotion[] = ["Mostly outbound", "Mixed inbound/outbound", "Mostly inbound"];
const ATTAINMENT_LEVELS = [0.8, 1.0, 1.25, 1.5];

export default function CalculatorPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Comp plan inputs
  const [baseSalary, setBaseSalary] = useState(75000);
  const [ote, setOte] = useState(150000);
  const [annualQuota, setAnnualQuota] = useState(1000000);
  const [model, setModel] = useState<"simple" | "tiered">("tiered");

  // Sales profile inputs
  const [segment, setSegment] = useState<Segment>("Mid-Market");
  const [industry, setIndustry] = useState<Industry>("HR/HCM");
  const [salesMotion, setSalesMotion] = useState<SalesMotion>("Mixed inbound/outbound");
  const [acv, setAcv] = useState(50000);
  const [winRate, setWinRate] = useState(25);
  const [meetingToOppRate, setMeetingToOppRate] = useState(50);

  const [calculated, setCalculated] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);

  // Apply segment defaults when segment changes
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
    return {
      baseSalary,
      ote,
      model,
      simpleRate: rates.simpleRate,
      tiers: rates.tiers,
      annualQuota,
    };
  }, [baseSalary, ote, annualQuota, model]);

  const assumptions: SalesAssumptions = useMemo(() => ({
    acv,
    winRate: winRate / 100,
    meetingToOppRate: meetingToOppRate / 100,
    coverageMultiple: SEGMENT_DEFAULTS[segment].pipelineCoverageMultiple,
    salesCycleDays: SEGMENT_DEFAULTS[segment].salesCycleDays,
    segment,
    industry,
    salesMotion,
    workingWeeksPerYear: 48,
    workingDaysPerWeek: 5,
  }), [acv, winRate, meetingToOppRate, segment, industry, salesMotion]);

  const attainmentResults = useMemo(() =>
    ATTAINMENT_LEVELS.map(att => ({
      attainment: att,
      projection: calculateCommission(compPlan, att),
      execution: reverseEngineerPlan(
        calculateCommission(compPlan, att).totalComp,
        compPlan,
        assumptions
      ),
    })),
    [compPlan, assumptions]
  );

  const oteExecution = useMemo(
    () => reverseEngineerPlan(ote, compPlan, assumptions),
    [ote, compPlan, assumptions]
  );

  const handleCalculate = () => {
    setIsLoading(true);
    setShowResultsModal(false);
    setTimeout(() => {
      setCalculated(true);
      setIsLoading(false);
      setShowResultsModal(true);
    }, 1200);
  };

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
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-3"
        >
          <div className="inline-flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
            <CalcIcon className="w-4 h-4" />
            Free Sales Comp Calculator
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            See What Your Comp Plan Actually Pays
          </h1>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto">
            Enter your comp plan details and get a full breakdown of your earnings at every attainment level — plus the activity required to get there.
          </p>
        </motion.div>

        {/* Input Form */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-5 sm:p-6 space-y-6"
        >
          <h2 className="section-title">Your Comp Plan</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="input-group">
              <Label>Base Salary</Label>
              <Input
                type="text"
                inputMode="numeric"
                value={`$${baseSalary.toLocaleString()}`}
                onChange={e => setBaseSalary(parseCurrency(e.target.value))}
              />
            </div>
            <div className="input-group">
              <Label>OTE</Label>
              <Input
                type="text"
                inputMode="numeric"
                value={`$${ote.toLocaleString()}`}
                onChange={e => setOte(parseCurrency(e.target.value))}
              />
            </div>
            <div className="input-group">
              <Label>Annual Quota</Label>
              <Input
                type="text"
                inputMode="numeric"
                value={`$${annualQuota.toLocaleString()}`}
                onChange={e => setAnnualQuota(parseCurrency(e.target.value))}
              />
            </div>
          </div>

          <div className="input-group max-w-xs">
            <Label>Commission Model</Label>
            <Select value={model} onValueChange={(v) => setModel(v as "simple" | "tiered")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="simple">Simple % of Revenue</SelectItem>
                <SelectItem value="tiered">Tiered Accelerators</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sales Profile — collapsible */}
          <div className="border-t border-border/30 pt-4">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 w-full text-left"
            >
              <h2 className="section-title">Sales Profile</h2>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showProfile ? "rotate-180" : ""}`} />
              {!showProfile && (
                <span className="text-xs text-muted-foreground ml-auto font-mono">
                  {segment} · {acv.toLocaleString()} ACV · {winRate}% win rate
                </span>
              )}
            </button>

            {showProfile && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="input-group">
                    <Label>Segment</Label>
                    <Select value={segment} onValueChange={(v) => applySegmentDefaults(v as Segment)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {SEGMENTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="input-group">
                    <Label>Industry</Label>
                    <Select value={industry} onValueChange={(v) => setIndustry(v as Industry)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="input-group">
                    <Label>Sales Motion</Label>
                    <Select value={salesMotion} onValueChange={(v) => setSalesMotion(v as SalesMotion)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {MOTIONS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <Label>ACV</Label>
                      <span className="font-mono text-foreground">{formatDollar(acv)}</span>
                    </div>
                    <Slider
                      value={[acv]}
                      onValueChange={([v]) => setAcv(v)}
                      min={5000}
                      max={500000}
                      step={5000}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <Label>Win Rate</Label>
                      <span className="font-mono text-foreground">{winRate}%</span>
                    </div>
                    <Slider
                      value={[winRate]}
                      onValueChange={([v]) => setWinRate(v)}
                      min={5}
                      max={60}
                      step={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <Label>Meeting → Opp Rate</Label>
                      <span className="font-mono text-foreground">{meetingToOppRate}%</span>
                    </div>
                    <Slider
                      value={[meetingToOppRate]}
                      onValueChange={([v]) => setMeetingToOppRate(v)}
                      min={10}
                      max={80}
                      step={5}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <Button onClick={handleCalculate} size="lg" className="w-full sm:w-auto gap-2">
            <TrendingUp className="w-4 h-4" />
            Calculate My Plan
          </Button>
        </motion.div>

        {/* Loading Spinner */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16 gap-4"
            >
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground font-medium">Crunching your numbers...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Modal Overlay */}
        <AnimatePresence>
          {showResultsModal && calculated && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-8 px-4"
              onClick={(e) => { if (e.target === e.currentTarget) setShowResultsModal(false); }}
            >
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.97 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative w-full max-w-4xl bg-background rounded-xl shadow-2xl border border-border/40"
              >
                <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-border/30 bg-background/95 backdrop-blur-sm rounded-t-xl">
                  <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Your Plan Results
                  </h2>
                  <button
                    onClick={() => setShowResultsModal(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-secondary transition-colors"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>

                <div className="p-5 sm:p-6 space-y-6">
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
                    {attainmentResults.map(({ attainment, projection }) => (
                      <tr
                        key={attainment}
                        className={`border-b border-border/20 ${attainment === 1.0 ? "bg-primary/5" : ""}`}
                      >
                        <td className="py-2.5 px-2 font-mono font-semibold">
                          {Math.round(attainment * 100)}%
                          {attainment === 1.0 && (
                            <span className="ml-1.5 text-[10px] text-primary font-medium">OTE</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-muted-foreground">
                          {formatDollar(projection.revenue)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-muted-foreground">
                          {formatDollar(projection.variableComp)}
                        </td>
                        <td className={`py-2.5 px-2 text-right font-mono font-semibold ${attainment === 1.0 ? "text-primary" : "text-foreground"}`}>
                          {formatDollar(projection.totalComp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {model === "tiered" && (
                <p className="text-[11px] text-muted-foreground italic">
                  Tiered accelerators: 1× rate to 100%, 1.5× to 125%, 2× above 125%
                </p>
              )}
            </div>

            {/* Execution Plan */}
            <div className="glass-card p-5 sm:p-6 space-y-4">
              <h2 className="section-title">What It Takes to Hit OTE</h2>
              <p className="text-xs text-muted-foreground">
                Activity required to earn <span className="text-primary font-semibold">{formatDollar(ote)}</span> based on your sales profile
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Meetings / Week", value: oteExecution.weeklyMeetings.toFixed(1), highlight: true },
                  { label: "Deals / Month", value: (oteExecution.dealsRequired / 12).toFixed(1), highlight: true },
                  { label: "Opps / Month", value: (oteExecution.oppsRequired / 12).toFixed(1), highlight: false },
                  { label: "Monthly Pipeline", value: formatDollar(oteExecution.monthlyPipeline), highlight: false },
                ].map(m => (
                  <div key={m.label} className={`text-center p-3 rounded-lg ${m.highlight ? "bg-primary/10 border border-primary/20" : "bg-secondary/50"}`}>
                    <p className="text-xs text-muted-foreground mb-1">{m.label}</p>
                    <p className={`font-mono font-bold text-lg ${m.highlight ? "text-primary" : "text-foreground"}`}>
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border/30 pt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Annual Deals", value: Math.ceil(oteExecution.dealsRequired).toString() },
                  { label: "Annual Opps", value: Math.ceil(oteExecution.oppsRequired).toString() },
                  { label: "Annual Meetings", value: Math.ceil(oteExecution.meetingsRequired).toString() },
                  { label: "Required Revenue", value: formatDollar(oteExecution.requiredRevenue) },
                ].map(r => (
                  <div key={r.label} className="text-center">
                    <p className="text-[11px] text-muted-foreground">{r.label}</p>
                    <p className="text-xs font-mono text-foreground font-medium">{r.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Reality Score */}
            <RealityScoreCard compPlan={compPlan} assumptions={assumptions} />

            {/* CTA */}
            {!user && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="glass-card p-6 text-center space-y-4 glow-teal"
              >
                <h2 className="text-lg font-bold text-foreground">
                  Turn This Into Your Daily Playbook
                </h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Create a free account to save your plan, run what-if scenarios, track weekly progress, and get AI-powered assumption coaching.
                </p>
                <Button size="lg" className="gap-2" onClick={() => navigate('/get-started', { state: { compPlan, assumptions, incomeGoal: ote } })}>
                    Get Started Free
                    <ArrowRight className="w-4 h-4" />
                </Button>
                <p className="text-[11px] text-muted-foreground">
                  No credit card required · Set up in 2 minutes
                </p>
              </motion.div>
            )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
