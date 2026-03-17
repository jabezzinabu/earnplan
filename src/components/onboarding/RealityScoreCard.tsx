import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Share2, Loader2, Check, Info, AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { calculateRealityScore, RealityScoreResult, RealitySubScore } from "@/lib/reality-score";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Props {
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
}

function scoreLabelColor(label: string): string {
  switch (label) {
    case "Strong Plan": return "text-green-400";
    case "Solid Plan": return "text-primary";
    case "Challenging": return "text-accent";
    case "Very Challenging": return "text-orange-400";
    case "Unrealistic": return "text-destructive";
    default: return "text-foreground";
  }
}

function ContextIcon({ icon }: { icon: RealitySubScore["contextIcon"] }) {
  switch (icon) {
    case "check": return <Check className="w-3 h-3 text-green-400 shrink-0" />;
    case "info": return <Info className="w-3 h-3 text-primary shrink-0" />;
    case "warn": return <AlertTriangle className="w-3 h-3 text-orange-400 shrink-0" />;
    case "cross": return <X className="w-3 h-3 text-destructive shrink-0" />;
  }
}

function SubScoreBar({ sub, delay }: { sub: RealitySubScore; delay: number }) {
  const pct = sub.max > 0 ? (sub.score / sub.max) * 100 : 0;
  const isMax = sub.score === sub.max;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{sub.label}</span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-foreground">{sub.score}/{sub.max}</span>
          {isMax && (
            <span className="text-[10px] font-semibold uppercase tracking-wider bg-primary/20 text-primary px-1.5 py-0.5 rounded-full leading-none">
              MAX
            </span>
          )}
        </div>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, delay, ease: "easeOut" }}
        />
      </div>
      <div className="flex items-center gap-1.5 mt-0.5">
        <ContextIcon icon={sub.contextIcon} />
        <span className="text-[11px] text-muted-foreground leading-tight">{sub.contextLabel}</span>
      </div>
    </div>
  );
}

export default function RealityScoreCard({ compPlan, assumptions }: Props) {
  const [sharing, setSharing] = useState(false);

  const result: RealityScoreResult = useMemo(
    () => calculateRealityScore(compPlan, assumptions),
    [compPlan, assumptions]
  );

  const handleShare = async () => {
    setSharing(true);
    try {
      const { data, error } = await supabase.from("shared_scores").insert({
        score: result.total,
        label: result.label,
        sub_scores: result.subScores as any,
        summary_bullets: result.summaryBullets as any,
      }).select("id").single();

      if (error) throw error;
      const url = `${window.location.origin}/score/${data.id}`;
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied!", description: "Share your Reality Score with anyone." });
    } catch {
      toast({ title: "Couldn't create share link", variant: "destructive" });
    } finally {
      setSharing(false);
    }
  };

  const subs = result.subScores;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-sm mx-auto glass-card p-6 space-y-5"
    >
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Your Comp Plan Reality Score
        </p>
        <motion.p
          className="metric-value-lg text-primary"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {result.total} <span className="text-lg text-muted-foreground">/ 100</span>
        </motion.p>
        <p className={`text-sm font-semibold ${scoreLabelColor(result.label)}`}>
          {result.label}
        </p>
      </div>

      <div className="space-y-4">
        <SubScoreBar sub={subs.quotaDifficulty} delay={0.3} />
        <SubScoreBar sub={subs.activityFeasibility} delay={0.5} />
        <SubScoreBar sub={subs.winRateRealism} delay={0.7} />
      </div>

      <div className="border-t border-border/40 pt-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          What this means
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {result.summaryParagraph}
        </p>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="w-full gap-1.5"
        onClick={handleShare}
        disabled={sharing}
      >
        {sharing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
        Share My Score
      </Button>
    </motion.div>
  );
}
