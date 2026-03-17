import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, ChevronDown, Send, Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { CommissionPlan, SalesAssumptions, Segment, Industry, SalesMotion } from "@/types/calculator";
import { deriveCommissionRates, calculateCommission } from "@/lib/commission";
import { reverseEngineerPlan, formatDollar } from "@/lib/income-plan";
import { calculateRealityScore } from "@/lib/reality-score";
import { SEGMENT_DEFAULTS } from "@/lib/presets";
import RealityScoreCard from "@/components/onboarding/RealityScoreCard";

const SEGMENTS: Segment[] = ["SMB", "Mid-Market", "Enterprise"];
const INDUSTRIES: Industry[] = ["HR/HCM", "AI/DevTools", "MarTech", "FinTech", "Other"];
const MOTIONS: SalesMotion[] = ["Mostly outbound", "Mixed inbound/outbound", "Mostly inbound"];
const ATTAINMENT_LEVELS = [0.8, 1.0, 1.25, 1.5];

export default function OfferAnalysisPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Offer meta
  const [companyName, setCompanyName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");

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

  const [showProfile, setShowProfile] = useState(false);
  const [calculated, setCalculated] = useState(false);
  const [saving, setSaving] = useState(false);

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
    acv,
    winRate: winRate / 100,
    meetingToOppRate: meetingToOppRate / 100,
    coverageMultiple: SEGMENT_DEFAULTS[segment].pipelineCoverageMultiple,
    salesCycleDays: SEGMENT_DEFAULTS[segment].salesCycleDays,
    segment, industry, salesMotion,
    workingWeeksPerYear: 48,
    workingDaysPerWeek: 5,
  }), [acv, winRate, meetingToOppRate, segment, industry, salesMotion]);

  const attainmentResults = useMemo(() =>
    ATTAINMENT_LEVELS.map(att => ({
      attainment: att,
      projection: calculateCommission(compPlan, att),
      execution: reverseEngineerPlan(calculateCommission(compPlan, att).totalComp, compPlan, assumptions),
    })),
    [compPlan, assumptions]
  );

  const oteExecution = useMemo(
    () => reverseEngineerPlan(ote, compPlan, assumptions),
    [ote, compPlan, assumptions]
  );

  const parseCurrency = (val: string) => {
    const n = parseInt(val.replace(/[^0-9]/g, ""), 10);
    return isNaN(n) ? 0 : n;
  };

  const handleAnalyze = () => setCalculated(true);

  const handleSaveAndShare = async () => {
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to save and share offer analyses.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const score = calculateRealityScore(compPlan, assumptions);
      const { data, error } = await supabase.from("offer_analyses").insert({
        user_id: user.id,
        company_name: companyName || "Untitled Company",
        role_title: roleTitle || "Sales Role",
        base_salary: baseSalary,
        ote,
        annual_quota: annualQuota,
        commission_model: model,
        segment,
        industry,
        sales_motion: salesMotion,
        acv,
        win_rate: winRate / 100,
        meeting_to_opp_rate: meetingToOppRate / 100,
        score_snapshot: score as any,
      }).select("id").single();

      if (error) throw error;
      const url = `${window.location.origin}/offer/${data.id}`;
      await navigator.clipboard.writeText(url);
      toast({ title: "Offer saved!", description: "Shareable link copied to clipboard." });
      navigate(`/offer/${data.id}`);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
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
                <Button asChild size="sm" variant="ghost"><Link to="/">Sign In</Link></Button>
                <Button asChild size="sm"><Link to="/get-started">Get Started Free</Link></Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
            <Briefcase className="w-4 h-4" />
            Offer Analysis Tool
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Score Any Sales Offer Before You Send It
          </h1>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto">
            Enter the offer details, get a Reality Score, and share a beautiful candidate-facing breakdown.
          </p>
        </motion.div>

        {/* Input Form */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5 sm:p-6 space-y-6">
          <h2 className="section-title">Offer Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="input-group">
              <Label>Company Name</Label>
              <Input value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Acme Corp" />
            </div>
            <div className="input-group">
              <Label>Role Title</Label>
              <Input value={roleTitle} onChange={e => setRoleTitle(e.target.value)} placeholder="Account Executive" />
            </div>
          </div>

          <h2 className="section-title">Comp Plan</h2>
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

          {/* Candidate Sales Profile */}
          <div className="border-t border-border/30 pt-4">
            <button onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-2 w-full text-left">
              <h2 className="section-title">Candidate Sales Profile</h2>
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

          <Button onClick={handleAnalyze} size="lg" className="w-full sm:w-auto gap-2">
            <Briefcase className="w-4 h-4" />
            Analyze This Offer
          </Button>
        </motion.div>

        {/* Results */}
        {calculated && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Attainment Table */}
            <div className="glass-card p-5 sm:p-6 space-y-4">
              <h2 className="section-title">Compensation at Every Attainment Level</h2>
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
                Activity required to earn <span className="text-primary font-semibold">{formatDollar(ote)}</span>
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
                    <p className={`font-mono font-bold text-lg ${m.highlight ? "text-primary" : "text-foreground"}`}>{m.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Reality Score */}
            <RealityScoreCard compPlan={compPlan} assumptions={assumptions} />

            {/* Save & Share CTA */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card p-6 text-center space-y-4 glow-teal">
              {user ? (
                <>
                  <h2 className="text-lg font-bold text-foreground">Share This With Your Candidate</h2>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Save this analysis and get a shareable link your candidate can view — complete with Reality Score and execution breakdown.
                  </p>
                  <Button onClick={handleSaveAndShare} size="lg" className="gap-2" disabled={saving}>
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Save & Copy Link
                  </Button>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-bold text-foreground">Sign In to Share With Candidates</h2>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Create a free account to save offer analyses and share beautiful candidate-facing breakdowns.
                  </p>
                  <Button asChild size="lg" className="gap-2">
                    <Link to="/get-started">Get Started Free <Send className="w-4 h-4" /></Link>
                  </Button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
