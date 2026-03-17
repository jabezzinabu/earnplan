import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, Shield, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { deriveCommissionRates, calculateCommission } from "@/lib/commission";
import { reverseEngineerPlan, formatDollar } from "@/lib/income-plan";
import { SEGMENT_DEFAULTS } from "@/lib/presets";
import RealityScoreCard from "@/components/onboarding/RealityScoreCard";
import type { Segment, Industry, SalesMotion } from "@/types/calculator";

const ATTAINMENT_LEVELS = [0.8, 1.0, 1.25, 1.5];

interface OfferData {
  id: string;
  company_name: string;
  role_title: string;
  base_salary: number;
  ote: number;
  annual_quota: number;
  commission_model: string;
  segment: string;
  industry: string;
  sales_motion: string;
  acv: number;
  win_rate: number;
  meeting_to_opp_rate: number;
}

export default function OfferViewPage() {
  const { id } = useParams<{ id: string }>();
  const [offer, setOffer] = useState<OfferData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!id) { setError("No offer ID"); setLoading(false); return; }
      const { data, error: err } = await supabase
        .from("offer_analyses")
        .select("*")
        .eq("id", id)
        .single();
      if (err || !data) { setError("Offer not found"); setLoading(false); return; }
      setOffer(data as OfferData);
      setLoading(false);
    }
    load();
  }, [id]);

  const compPlan: CommissionPlan | null = useMemo(() => {
    if (!offer) return null;
    const rates = deriveCommissionRates(offer.base_salary, offer.ote, offer.annual_quota);
    return {
      baseSalary: offer.base_salary,
      ote: offer.ote,
      model: offer.commission_model as "simple" | "tiered",
      simpleRate: rates.simpleRate,
      tiers: rates.tiers,
      annualQuota: offer.annual_quota,
    };
  }, [offer]);

  const assumptions: SalesAssumptions | null = useMemo(() => {
    if (!offer) return null;
    const seg = offer.segment as Segment;
    const segDefaults = SEGMENT_DEFAULTS[seg] || SEGMENT_DEFAULTS["Mid-Market"];
    return {
      acv: offer.acv,
      winRate: offer.win_rate,
      meetingToOppRate: offer.meeting_to_opp_rate,
      coverageMultiple: segDefaults.pipelineCoverageMultiple,
      salesCycleDays: segDefaults.salesCycleDays,
      segment: seg,
      industry: offer.industry as Industry,
      salesMotion: offer.sales_motion as SalesMotion,
      workingWeeksPerYear: 48,
      workingDaysPerWeek: 5,
    };
  }, [offer]);

  const attainmentResults = useMemo(() => {
    if (!compPlan || !assumptions) return [];
    return ATTAINMENT_LEVELS.map(att => ({
      attainment: att,
      projection: calculateCommission(compPlan, att),
      execution: reverseEngineerPlan(calculateCommission(compPlan, att).totalComp, compPlan, assumptions),
    }));
  }, [compPlan, assumptions]);

  const oteExecution = useMemo(() => {
    if (!compPlan || !assumptions || !offer) return null;
    return reverseEngineerPlan(offer.ote, compPlan, assumptions);
  }, [offer, compPlan, assumptions]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !offer || !compPlan || !assumptions || !oteExecution) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">{error || "Offer not found"}</p>
        <Button asChild variant="outline"><Link to="/">Go Home</Link></Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="EarnPlan" className="h-6" />
          </Link>
          <Button asChild size="sm">
            <Link to="/get-started">Build Your Own Plan</Link>
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Offer Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
            <Briefcase className="w-4 h-4" />
            Offer Analysis
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {offer.role_title} at {offer.company_name}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span>Base: <span className="text-foreground font-mono font-semibold">{formatDollar(offer.base_salary)}</span></span>
            <span>OTE: <span className="text-primary font-mono font-semibold">{formatDollar(offer.ote)}</span></span>
            <span>Quota: <span className="text-foreground font-mono font-semibold">{formatDollar(offer.annual_quota)}</span></span>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-1">
            <span className="px-2 py-0.5 rounded bg-secondary/50">{offer.segment}</span>
            <span className="px-2 py-0.5 rounded bg-secondary/50">{offer.industry}</span>
            <span className="px-2 py-0.5 rounded bg-secondary/50">{offer.sales_motion}</span>
          </div>
        </motion.div>

        {/* Attainment Table */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5 sm:p-6 space-y-4">
          <h2 className="section-title">What This Offer Pays</h2>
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
        </motion.div>

        {/* Execution Plan */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-5 sm:p-6 space-y-4">
          <h2 className="section-title">What It Takes to Hit OTE</h2>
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
        </motion.div>

        {/* Reality Score */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <RealityScoreCard compPlan={compPlan} assumptions={assumptions} />
        </motion.div>

        {/* CTA for candidate */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card p-6 text-center space-y-4 glow-teal">
          <div className="inline-flex items-center gap-2 text-primary">
            <Shield className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Want to Build Your Own Earnings Plan?</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Create a free EarnPlan account to track your income plan, get weekly coaching, and know exactly what it takes to hit your number.
          </p>
          <Button asChild size="lg">
            <Link to="/get-started">Get Started Free</Link>
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
